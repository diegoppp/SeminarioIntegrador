
import {
  CalendarDays,
  MapPin,
  X,
  ArrowRight,
} from 'lucide-react'

import { Evento } from '@/hooks/useEvent'
import Overlay from '@/components/ui/Overlay'
import Eyebrow from '@/components/ui/Eyebrow'
import PrimaryAction from '@/components/ui/PrimaryAction'
import { useEventDisponibilidad } from '@/hooks/useEventDisponibilidad'
import { formatPrice } from '@/lib/utils'

interface EventSelectedProps {
  event: Evento
  onClose: () => void
  onBuy: () => void
}

function getMinPrice(event: Evento) {
  const tarifas = event.tarifasEntrada || []
  if (tarifas.length > 0) {
    const prices = tarifas.map((t) => Number(t.monto || 0)).filter((p) => !Number.isNaN(p))
    if (prices.length > 0) return Math.min(...prices)
  }
  return 0
}

export default function EventSelected({
  event,
  onClose,
  onBuy,
}: EventSelectedProps) {
  const { data: disponibilidad } = useEventDisponibilidad(event?.id)
  const minPrice = getMinPrice(event)
  const hasTarifas = (event.tarifasEntrada && event.tarifasEntrada.length > 0) || (event.entradas && event.entradas.length > 0)
  return (
    <Overlay onClick={onClose}>
      <div className="relative max-h-[90vh] w-full max-w-190 overflow-auto rounded-[9px] bg-background"
        //Evita que se cierre al hacer click en el contenido 
        onClick={e => e.stopPropagation()}
      >
        <button className="absolute right-4 top-4 z-1 grid size-8.5 place-items-center rounded-full border-0 bg-[#1f1f1f] text-[#50514d]"
          onClick={onClose}>
          <X size={20} />
        </button>

        <img className="h-57.5 w-full object-cover"
          src={event.imagenUrl || 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?q=80&w=2162&auto=format&fit=crop'}
          alt={event.nombre}
        />

        <div className="p-7 px-8 max-[800px]:p-5.75">
          <Eyebrow>
            {event.tipoEvento?.nombre || event.tipoEventoNombre}
          </Eyebrow>

          <h2 className="mt-2 font-serif text-[42px] font-normal">
            {event.nombre}
          </h2>

          <p className="mb-5.75 mt-1 text-[#777974]">
            {event.descripcion}
          </p>

          <div className="flex gap-8.75 border-y border-border py-4.25 max-[800px]:flex-col max-[800px]:gap-3.75">
            <span className="flex flex-col gap-1.25 text-xs">
              <CalendarDays size={17} className="text-primary" />
              <b>{event.fechaHoraInicio}</b>
            </span>

            <span className="flex flex-col gap-1.25 text-xs">
              <MapPin size={17} className="text-primary" />

              <b>
                {event.ubicacionEvento?.direccion ||
                  event.ubicacionEvento?.nombre}
              </b>

              <small className="ml-6.25 text-[#888]">
                {event.ubicacionEvento?.nombre}
              </small>
            </span>
          </div>

          <div className="mt-4.75 rounded-md bg-[#1f1f1f] p-4.25">
            <div className="flex justify-between text-xs">
              <span>Entradas disponibles</span>
              <strong className="text-[#4b8c63]">
                {disponibilidad
                  ? `${disponibilidad.disponibles} disponibles`
                  : 'Cargando...'}
              </strong>
            </div>

            <div className="my-3 h-1.5 overflow-hidden rounded-[5px] bg-[#d7d4cc]">
              <i
                className="block h-full rounded-[5px] bg-[#71ac7e]"
                style={{ width: `${disponibilidad?.porcentajeDisponible ?? 0}%` }}
              />
            </div>

            <small className="text-[11px] text-[#878983]">
              {disponibilidad
                ? disponibilidad.disponibles > 0
                  ? 'Entradas listas para comprar'
                  : 'Sin entradas para comprar'
                : 'Consultando disponibilidad...'}
            </small>
          </div>

          <div className="mt-6 flex items-end justify-between max-[800px]:flex-col max-[800px]:items-stretch max-[800px]:gap-3.5">
            <div>
              <small className="block text-[11px] text-[#888]">
                Entradas
              </small>

              <strong className="mt-0.75 block text-[16px]">
                {hasTarifas
                  ? `Desde ${formatPrice(minPrice)}`
                  : 'Sin precio configurado'}
              </strong>

            </div>

            <PrimaryAction
              className="flex items-center justify-center gap-2"
              onClick={onBuy}
            >
              Ver entradas <ArrowRight size={17} />
            </PrimaryAction>
          </div>
        </div>
      </div>
    </Overlay>
  )
}
