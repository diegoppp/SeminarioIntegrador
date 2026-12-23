import type { Evento, TarifaEntrada } from '@/features/events/types/events'

export type EstadoVenta = 'PENDIENTE_PAGO' | 'PAGADA' | 'CANCELADA'
export type EstadoEntrada = 'DISPONIBLE' | 'RESERVADA' | 'VENDIDA' | 'ANULADA' | 'USADA'

export interface EntradaCompra {
  id: number
  codigoQR?: string | null
  estado: EstadoEntrada
  sectorId: number
  tarifaEntradaId?: number | null
}

export interface DetalleVentaResponse {
  id: string
  cantidad: number
  precioUnitario: number | string
  subtotal: number | string
  eventoId?: number | null
  evento?: Evento | null
  sectorId?: number | null
  tarifaEntradaId?: number | null
  tarifaEntrada?: TarifaEntrada | null
  entradas?: EntradaCompra[]
}

export interface VentaResponse {
  id: string
  numeroVenta: string
  fechaVenta: string
  estado: EstadoVenta
  total: number | string
  fechaExpiracion?: string | null
  cobro?: {
    id: string
    monto: number | string
    estadoCobro: 'PENDIENTE' | 'APROBADO' | 'RECHAZADO'
    idTransaccion?: string | null
    ordenId?: string | null
    urlCheckout?: string | null
    estadoExterno?: string | null
  } | null
  detalleVenta?: DetalleVentaResponse[]
  usuario?: {
    id: string
    nombre: string
    apellido: string
    email: string
  }
}
