import { CalendarDays, Image as ImageIcon, MapPin } from 'lucide-react'
import { formatDay, formatMonth, formatPrice } from '@/lib/utils'
import Eyebrow from '@/components/ui/Eyebrow'
import { getEventImageUrl } from '@/lib/api'
import type { Evento } from '@/features/events/types/events'
import { getMinPrice } from '@/features/events/utils'
import FavoriteButton from '@/features/favorites/components/FavoriteButton'

interface EventCardProps {
  event: Evento
  onSelect: () => void
  esFavorito: boolean
  onToggleFavorito: () => void
}

export function EventCard({ event, onSelect, esFavorito, onToggleFavorito }: EventCardProps) {
  const image = getEventImageUrl(event.imagenArchivo)
  const day = formatDay(event.fechaHoraInicio)
  const month = formatMonth(event.fechaHoraInicio)
  const dateLabel = `${day} ${month}`
  const city = event.ubicacionEvento?.nombre || 'Sin ubicación'
  const category = event.tipoEvento?.nombre || event.tipoEventoNombre || 'Evento'
  const price = getMinPrice(event)
  const hasTarifas = (event.tarifasEntrada && event.tarifasEntrada.length > 0) || (event.entradas && event.entradas.length > 0)

  return <article className="group relative">
    <div className="absolute right-3.25 top-3.25 z-1">
      <FavoriteButton nombreEvento={event.nombre} activo={esFavorito} onToggle={onToggleFavorito} />
    </div>
    <div className="relative block h-52 w-full overflow-hidden rounded-md bg-[#ddd] max-[800px]:h-55" onClick={onSelect} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelect() }} role="button" tabIndex={0} aria-label={`Ver ${event.nombre}`}>
      {image ? (
        <img className="h-full w-full object-cover transition-transform duration-350 group-hover:scale-[1.04]" src={image} alt={event.nombre} />
      ) : (
        <div className="grid h-full place-items-center text-[#797b77]" aria-hidden="true">
          <ImageIcon size={34} />
        </div>
      )}
      <span className="absolute left-3.25 top-3.25 rounded-md border border-primary bg-primary px-3.25 py-2.25 text-[13px] font-medium text-primary-foreground">{category}</span>
      <div className="absolute bottom-3 left-3.25 grid h-12 w-11.25 place-items-center rounded-sm bg-card p-1.25 leading-none"><strong className="text-lg">{day}</strong><span className="text-[10px] font-bold text-primary">{month}</span></div>
    </div>
    <div className="flex items-start justify-between gap-2.5 pb-3.25 pt-4"><div><Eyebrow>{category}</Eyebrow><h3 className="mb-1 mt-1.25 text-lg tracking-[-0.4px]">{event.nombre}</h3><p className="m-0 text-xs text-[#797b77]">{event.descripcion?.slice(0, 60)}{event.descripcion && event.descripcion.length > 60 ? '...' : ''}</p></div><strong className="whitespace-nowrap pt-4.75 text-xs">{hasTarifas ? `Desde ${formatPrice(price)}` : 'Sin tarifas'}</strong></div>
    <div className="flex gap-3.75 border-t border-[#e1e0da] pt-2.75 text-[11px] text-[#7a7c78]"><span className="flex items-center gap-1.25"><MapPin size={14} />{city}</span><span className="flex items-center gap-1.25"><CalendarDays size={14} />{dateLabel}</span></div>
    {typeof event.entradasRestantes === 'number' && (
      <p className="mt-2 text-[11px] font-medium text-emerald-400">
        {event.entradasRestantes} entradas restantes
      </p>
    )}
  </article>
}
