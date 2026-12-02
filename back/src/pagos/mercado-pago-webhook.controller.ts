import {
  BadRequestException,
  Controller,
  Headers,
  HttpCode,
  Logger,
  NotFoundException,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { createHmac, timingSafeEqual } from 'crypto';

import { CheckoutService } from '../venta/checkout.service';
import { MercadoPagoService } from '../mercadopago/mercado-pago.service';

type WebhookBody = {
  id?: string | number;
  type?: string;
  action?: string;
  data?: { id?: string | number };
};

const TIPOS_ORDEN = ['order', 'orders_v2', 'orders'];

@Controller('pagos/mercadopago')
export class MercadoPagoWebhookController {
  private readonly logger = new Logger(MercadoPagoWebhookController.name);
  private avisoFirmaSinConfigurar = false;

  constructor(
    private readonly checkoutService: CheckoutService,
    private readonly mercadoPagoService: MercadoPagoService,
    private readonly config: ConfigService,
  ) {}

  @Post('webhook')
  @HttpCode(200)
  async recibir(
    @Req() req: Request & { body?: WebhookBody },
    @Headers('x-signature') firma?: string,
    @Headers('x-request-id') requestId?: string,
  ) {
    const body: WebhookBody = (req.body ?? {}) as WebhookBody;
    const query = req.query as Record<string, string | string[] | undefined>;
    const queryDataId = query['data.id'];
    const dataId = String(
      (Array.isArray(queryDataId) ? queryDataId[0] : queryDataId) ??
        body.data?.id ??
        '',
    );
    const queryType = query.type;
    const tipo = String(
      body.type ?? (Array.isArray(queryType) ? queryType[0] : queryType) ?? '',
    );

    if (!this.firmaValida(firma, requestId, dataId)) {
      this.logger.warn('Webhook de Mercado Pago con firma inválida');
      throw new UnauthorizedException('Firma de webhook inválida');
    }

    // Los webhooks de Payment no sirven para Orders. Se responden 200 para que
    // Mercado Pago no reintente, pero se avisa para corregir la configuración.
    if (tipo === 'payment') {
      this.logger.warn(
        'Se recibió un webhook de tipo payment. Configurá el evento Order (Orders API) en el panel de Mercado Pago',
      );
      return { ok: true, ignorado: 'payment: usar evento Order' };
    }
    if (tipo && !TIPOS_ORDEN.includes(tipo)) {
      return { ok: true, ignorado: tipo };
    }
    if (!dataId) {
      return { ok: true, ignorado: 'sin order id' };
    }

    try {
      const pago =
        await this.mercadoPagoService.obtenerOrdenParaWebhook(dataId);
      if (!pago.referenciaExterna) {
        this.logger.warn(`La order ${dataId} no tiene external_reference`);
        return { ok: true, ignorado: 'sin external_reference' };
      }

      const venta = await this.checkoutService.aplicarPagoExterno(pago);
      return {
        ok: true,
        ventaId: venta.id,
        estado: venta.estado,
      };
    } catch (error) {
      // Errores de negocio no se resuelven reintentando: se registran y se
      // responde 200 para evitar una tormenta de reintentos de Mercado Pago.
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        this.logger.error(
          `No se pudo aplicar la order ${dataId}: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
        return { ok: true, procesado: false };
      }
      throw error;
    }
  }

  private firmaValida(
    firma: string | undefined,
    requestId: string | undefined,
    dataId: string,
  ): boolean {
    const secreto = this.config.get<string>('MP_WEBHOOK_SECRET');
    if (!secreto) {
      if (!this.avisoFirmaSinConfigurar) {
        this.logger.warn(
          'MP_WEBHOOK_SECRET no configurado: no se valida la firma del webhook',
        );
        this.avisoFirmaSinConfigurar = true;
      }
      return true;
    }

    if (!firma || !dataId) return false;

    const partes = new Map<string, string>();
    for (const parte of firma.split(',')) {
      const [clave, ...resto] = parte.trim().split('=');
      if (clave && resto.length) partes.set(clave, resto.join('='));
    }

    const ts = partes.get('ts');
    const v1 = partes.get('v1');
    if (!ts || !v1) return false;

    // La firma de Orders se calcula con el ID de la order en minúsculas.
    const idEnMinusculas = dataId.toLowerCase();
    const manifiestos = requestId
      ? [`id:${idEnMinusculas};request-id:${requestId};ts:${ts};`]
      : [`id:${idEnMinusculas};ts:${ts};`];
    const recibido = Buffer.from(v1, 'utf8');

    return manifiestos.some((manifiesto) => {
      const esperado = createHmac('sha256', secreto)
        .update(manifiesto)
        .digest('hex');
      const calculado = Buffer.from(esperado, 'utf8');
      return (
        calculado.length === recibido.length &&
        timingSafeEqual(calculado, recibido)
      );
    });
  }
}
