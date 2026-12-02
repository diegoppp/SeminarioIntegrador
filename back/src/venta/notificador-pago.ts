import type { Venta } from './entities/venta.entity';

/**
 * Punto de extensión para reaccionar a un pago confirmado.
 *
 * CheckoutService sólo conoce esta interfaz: hoy la implementa el envío de mail,
 * pero cuando la confirmación pase a una pasarela real (webhook) se puede llamar
 * al mismo notificador sin cambiar la lógica de checkout.
 */
export const NOTIFICADOR_PAGO = 'NOTIFICADOR_PAGO';

export interface NotificadorPago {
  notificarPagoConfirmado(venta: Venta): Promise<void>;
}
