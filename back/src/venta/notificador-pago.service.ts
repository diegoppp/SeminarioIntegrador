import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

import type { Venta } from './entities/venta.entity';
import type { NotificadorPago } from './notificador-pago';
import { QrService } from './qr.service';

/** Envía las entradas (con su QR) por correo después de confirmar el pago. */
@Injectable()
export class NotificadorPagoMailService implements NotificadorPago {
  private readonly logger = new Logger(NotificadorPagoMailService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly qrService: QrService,
  ) {}

  async notificarPagoConfirmado(venta: Venta): Promise<void> {
    const email = venta.usuario?.email;
    if (!email) return;

    const apiKey = this.config.get<string>('RESEND_API_KEY');
    if (!apiKey) {
      this.logger.warn(
        'RESEND_API_KEY no configurada: no se envió el correo de entradas',
      );
      return;
    }

    const entradas = (venta.detalleVenta ?? []).flatMap(
      (detalle) => detalle.entradas ?? [],
    );
    const attachments = await Promise.all(
      entradas.map(async (entrada, indice) => ({
        filename: `entrada-${entrada.codigoQR ?? entrada.id}.png`,
        content: await this.qrService.generarPng(
          entrada.codigoQR ?? String(entrada.id),
        ),
        contentType: 'image/png',
        contentId: `qr-${indice}`,
      })),
    );

    const from =
      this.config.get<string>('RESEND_FROM_EMAIL') ?? 'onboarding@resend.dev';
    const resend = new Resend(apiKey);

    const resultado = await resend.emails.send({
      from,
      to: [email],
      subject: `Tus entradas para ${this.nombreEvento(venta)}`,
      html: this.construirHtml(venta, entradas.length),
      attachments,
    });

    if (resultado.error) {
      throw new Error(resultado.error.message);
    }

    this.logger.log(
      `Correo de entradas enviado a ${email} (${venta.numeroVenta})`,
    );
  }

  private nombreEvento(venta: Venta): string {
    return (
      venta.detalleVenta?.[0]?.tarifaEntrada?.evento?.nombre ?? 'tu evento'
    );
  }

  private construirHtml(venta: Venta, cantidadEntradas: number): string {
    const escape = (valor: unknown): string => {
      const texto =
        valor == null
          ? ''
          : typeof valor === 'string' ||
              typeof valor === 'number' ||
              typeof valor === 'boolean'
            ? String(valor)
            : '';
      return texto
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
    };

    const dinero = new Intl.NumberFormat('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

    const detalleHtml = (venta.detalleVenta ?? [])
      .map((detalle) => {
        const evento = detalle.tarifaEntrada?.evento?.nombre ?? 'Evento';
        const sector = detalle.tarifaEntrada?.sector?.nombre ?? 'General';
        return `<li>${escape(evento)} · ${escape(sector)} · ${detalle.cantidad} × $${dinero.format(Number(detalle.precioUnitario) || 0)} = $${dinero.format(Number(detalle.subtotal) || 0)}</li>`;
      })
      .join('');

    const qrHtml = Array.from(
      { length: cantidadEntradas },
      (_, indice) =>
        `<div style="display:inline-block;margin:8px;text-align:center"><img src="cid:qr-${indice}" width="160" alt="QR de entrada" /></div>`,
    ).join('');

    const frontendUrl =
      this.config.get<string>('FRONTEND_URL') ?? 'http://localhost:3000';
    const link = `${frontendUrl}/checkout/${venta.id}`;

    return `
      <div style="font-family:Arial,sans-serif;color:#222;max-width:640px">
        <h1>¡Tu compra fue confirmada!</h1>
        <p>Hola ${escape(venta.usuario?.nombre)},</p>
        <p>Compra <strong>${escape(venta.numeroVenta)}</strong> · ${escape(new Date(venta.fechaVenta).toLocaleString('es-AR'))}</p>
        <ul>${detalleHtml}</ul>
        <p><strong>Total: $${dinero.format(Number(venta.total) || 0)}</strong></p>
        <h2>Tus entradas</h2>
        <p>Mostrá estos códigos en el ingreso al evento:</p>
        <div>${qrHtml}</div>
        <p><a href="${escape(link)}">Ver mis entradas</a></p>
      </div>
    `;
  }
}
