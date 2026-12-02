import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const API_BASE = 'https://api.mercadopago.com';

export type EstadoPagoExterno = 'APROBADO' | 'PENDIENTE' | 'RECHAZADO';

/** Estado de una order de Checkout Pro, normalizado para el checkout. */
export interface PagoExterno {
  /** ID de la transacción (payment) o de la order si aún no hay payment. */
  id: string;
  ordenId: string;
  estado: EstadoPagoExterno;
  estadoExterno: string;
  monto: number;
  moneda: string;
  referenciaExterna: string | null;
  medioPago: string | null;
  fechaAprobacion: string | null;
  payload: Record<string, unknown>;
}

export interface OrdenCreada {
  ordenId: string;
  urlCheckout: string;
  respuesta: Record<string, unknown>;
}

@Injectable()
export class MercadoPagoService {
  private readonly logger = new Logger(MercadoPagoService.name);

  constructor(private readonly config: ConfigService) {}

  get frontendUrl(): string {
    return (
      this.config.get<string>('FRONTEND_URL') || 'http://localhost:3000'
    ).replace(/\/+$/, '');
  }

  private get accessToken(): string {
    const accessToken = this.config.get<string>('MP_ACCESS_TOKEN')?.trim();
    if (!accessToken) {
      throw new BadRequestException(
        'Falta configurar MP_ACCESS_TOKEN para cobrar con Mercado Pago',
      );
    }
    return accessToken;
  }

  private get moneda(): string {
    return this.config.get<string>('MP_CURRENCY') ?? 'ARS';
  }

  /** Estado de la cuenta única usada por la demo. */
  estado() {
    return {
      configurado: !!this.config.get<string>('MP_ACCESS_TOKEN')?.trim(),
      cuentaUnica: true,
      moneda: this.moneda,
    };
  }

  /** Crea una order de Checkout Pro con la cuenta única de la demo. */
  async crearOrden(input: {
    ventaId: string;
    numeroVenta: string;
    payerEmail: string;
    total: number;
    fechaExpiracion: Date | null;
    items: Array<{
      id: string;
      title: string;
      description: string;
      quantity: number;
      unitPrice: number;
    }>;
  }): Promise<OrdenCreada> {
    const accessToken = this.accessToken;
    const frontendUrl = this.frontendUrl;

    if (
      frontendUrl.includes('localhost') ||
      frontendUrl.includes('127.0.0.1')
    ) {
      this.logger.warn(
        'FRONTEND_URL apunta a localhost: Mercado Pago puede rechazar las URLs de retorno',
      );
    }

    const body: Record<string, unknown> = {
      type: 'online',
      processing_mode: 'manual',
      capture_mode: 'automatic_async',
      total_amount: Number(input.total).toFixed(2),
      external_reference: input.ventaId,
      description: `Compra ${input.numeroVenta}`,
      payer: { email: input.payerEmail },
      items: input.items.map((item) => ({
        external_code: item.id.slice(0, 30),
        title: item.title,
        description: item.description,
        quantity: item.quantity,
        unit_price: Number(item.unitPrice).toFixed(2),
      })),
      config: {
        online: {
          success_url: `${frontendUrl}/checkout/${input.ventaId}?pago=aprobado`,
          failure_url: `${frontendUrl}/checkout/${input.ventaId}?pago=rechazado`,
          pending_url: `${frontendUrl}/checkout/${input.ventaId}?pago=pendiente`,
          auto_return: 'approved',
          allowed_user_type: 'account_only',
        },
        payment_method: {
          not_allowed_types: [
            'ticket',
            'credit_card',
            'debit_card',
            'prepaid_card',
          ],
          max_installments: 1,
        },
      },
    };

    if (input.fechaExpiracion) {
      body.expiration_time = this.duracionIso(input.fechaExpiracion);
    }

    const respuesta = await this.request<Record<string, unknown>>(
      '/v1/orders',
      accessToken,
      {
        method: 'POST',
        headers: {
          'X-Idempotency-Key': this.claveIdempotencia(input.ventaId),
        },
        body: JSON.stringify(body),
      },
    );

    const ordenId = this.texto(respuesta.id) ?? '';
    const urlCheckout = this.texto(respuesta.checkout_url) ?? '';

    if (!ordenId || !urlCheckout) {
      throw new BadRequestException(
        'Mercado Pago no devolvió la URL de checkout de la order',
      );
    }

    return { ordenId, urlCheckout, respuesta };
  }

  /** Consulta una order usando la cuenta única de la demo. */
  async consultarOrden(ordenId: string): Promise<PagoExterno> {
    const data = await this.request<Record<string, unknown>>(
      `/v1/orders/${encodeURIComponent(ordenId)}`,
      this.accessToken,
      { method: 'GET' },
    );
    return this.mapearOrden(data);
  }

  async obtenerOrdenParaWebhook(ordenId: string): Promise<PagoExterno> {
    const orden = await this.consultarOrden(ordenId);
    if (!orden.ordenId) {
      throw new NotFoundException('Mercado Pago no encontró la order');
    }
    return orden;
  }

  private claveIdempotencia(ventaId: string): string {
    return ventaId.slice(0, 128);
  }

  private duracionIso(hasta: Date): string {
    const minutos = Math.max(
      1,
      Math.ceil((hasta.getTime() - Date.now()) / 60_000),
    );
    const dias = Math.floor(minutos / 1440);
    const horas = Math.floor((minutos % 1440) / 60);
    const mins = minutos % 60;

    let resultado = 'P';
    if (dias) resultado += `${dias}D`;
    if (dias || horas || mins) resultado += 'T';
    if (horas) resultado += `${horas}H`;
    if (mins || (!dias && !horas)) resultado += `${mins}M`;
    return resultado;
  }

  private texto(valor: unknown): string | null {
    if (valor == null) return null;
    if (typeof valor === 'string') return valor;
    if (typeof valor === 'number' || typeof valor === 'boolean') {
      return String(valor);
    }
    return null;
  }

  private mapearOrden(data: Record<string, unknown>): PagoExterno {
    const status = this.texto(data.status) ?? '';
    const statusDetail = this.texto(data.status_detail) ?? '';

    let estado: EstadoPagoExterno = 'RECHAZADO';
    if (status === 'processed' && statusDetail !== 'partially_refunded') {
      estado = 'APROBADO';
    } else if (['created', 'processing', 'action_required'].includes(status)) {
      estado = 'PENDIENTE';
    }

    const transacciones = data.transactions as {
      payments?: Array<Record<string, unknown>>;
    };
    const pago = Array.isArray(transacciones?.payments)
      ? transacciones.payments[0]
      : undefined;
    const medioDePago = (pago?.payment_method ?? {}) as Record<string, unknown>;

    const ordenId = this.texto(data.id) ?? '';
    const paymentId = this.texto(pago?.id);

    return {
      id: paymentId ?? ordenId,
      ordenId,
      estado,
      estadoExterno: statusDetail || status,
      monto: Number(data.total_amount ?? data.total_paid_amount ?? 0),
      moneda: this.texto(data.currency) ?? this.moneda,
      referenciaExterna: this.texto(data.external_reference),
      medioPago:
        this.texto(medioDePago.id) ?? this.texto(medioDePago.type) ?? null,
      fechaAprobacion:
        this.texto(pago?.date_approved) ?? this.texto(data.last_updated_date),
      payload: data,
    };
  }

  private async request<T>(
    path: string,
    accessToken: string,
    init: RequestInit,
  ): Promise<T> {
    const respuesta = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    });
    return this.leerRespuesta<T>(respuesta);
  }

  private async leerRespuesta<T>(respuesta: Response): Promise<T> {
    const texto = await respuesta.text();
    let data: unknown = {};
    try {
      data = texto ? JSON.parse(texto) : {};
    } catch {
      data = { message: texto };
    }

    if (!respuesta.ok) {
      const mensaje =
        (data as { message?: string; error?: string })?.message ??
        (data as { error?: string })?.error ??
        `HTTP ${respuesta.status}`;
      this.logger.error(
        `Mercado Pago respondió ${respuesta.status}: ${mensaje}`,
      );
      throw new BadRequestException(`Mercado Pago: ${mensaje}`);
    }

    return data as T;
  }
}
