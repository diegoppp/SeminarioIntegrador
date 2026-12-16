import type { Evento } from '@/features/events/types/events'

export function getMinPrice(evento: Evento) {
  const tarifas = evento.tarifasEntrada ?? []
  const precios = tarifas
    .map(tarifa => Number(tarifa.monto || 0))
    .filter(precio => !Number.isNaN(precio))

  return precios.length ? Math.min(...precios) : 0
}
