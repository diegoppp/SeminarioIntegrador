import { Evento } from '@/hooks/useEvent'
import type { Event } from '@/components/EventCard'
import { formatFullDate } from '@/lib/utils'

const fallbackImage = 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?q=80&w=2162&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'

export function mapEventoToCard(event: Evento): Event {
  const image = event.imagenUrl || fallbackImage
  return {
    ...event,
    title: event.nombre,
    image,
    tag: event.tipoEvento?.nombre || event.tipoEventoNombre,
    color: 'coral',
    category: event.tipoEvento?.nombre || event.tipoEventoNombre,
    artist: event.ubicacionEvento?.direccion || '',
    date: formatFullDate(event.fechaHoraInicio),
    price: 0,
    city: event.ubicacionEvento?.nombre || '',
    fullDate: formatFullDate(event.fechaHoraInicio),
    place: event.ubicacionEvento?.direccion || event.ubicacionEvento?.nombre || '',
  }
}
