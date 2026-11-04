import { ArrowRight, Search } from 'lucide-react'

import Eyebrow from '@/components/ui/Eyebrow'
import { Evento } from '@/hooks/useEvent'
import { EventCard } from '@/components/EventCard'
import { mapEventoToCard } from '@/lib/mappers'

interface EventCatalogProps {
  filtered: Evento[]
  availableTipos: string[]
  tipoEvento: string
  setTipoEvento: (tipo: string) => void
  setSelected: (event: ReturnType<typeof mapEventoToCard>) => void
}

export default function EventCatalog({
  filtered,
  availableTipos,
  tipoEvento,
  setTipoEvento,
  setSelected,
}: EventCatalogProps) {
  return (
    <section
      className="mx-auto max-w-310 px-10 pb-22.5 pt-19 max-[800px]:px-5.5 max-[800px]:py-13.75"
      id="eventos"
    >
      <div className="mb-10.75 flex items-end justify-between max-[800px]:block">
        <div>
          <Eyebrow>Elegí tu próxima salida</Eyebrow>

          <h2 className="mt-2.75 font-serif text-[47px] font-normal leading-none tracking-[-1.5px] max-[800px]:text-[38px]">
            Eventos que no te
            <br />
            <em className="not-italic text-primary">
              vas a querer perder.
            </em>
          </h2>
        </div>

        <button className="flex items-center gap-2.25 rounded-[5px] border border-[#c7c6c0] bg-transparent px-3.75 py-2.75 text-[13px] text-[#4d504d] max-[800px]:mt-5.5">
          Ver todos los eventos <ArrowRight size={17} />
        </button>
      </div>

      <div className="mb-6.5 flex items-center gap-2.5 overflow-auto pb-0.75">
        <div className="flex min-w-max flex-1 gap-1.25">
          {availableTipos.map((item) => (
            <button
              className={`rounded p-[9px_13px] text-[13px] ${
                tipoEvento === item
                  ? 'bg-foreground text-white'
                  : 'border-0 bg-transparent text-[#787b76]'
              }`}
              onClick={() => setTipoEvento(item)}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtered.length ? (
        <div className="grid grid-cols-3 gap-x-5 gap-y-10.5 max-[800px]:grid-cols-1 max-[800px]:gap-y-7.5">
          {filtered.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onSelect={() => setSelected(mapEventoToCard(event))}
            />
          ))}
        </div>
      ) : (
        <div className="px-5 py-17.5 text-center text-[#82847f]">
          <Search size={26} className="mx-auto text-primary" />

          <h3 className="my-3.75 mb-1.25 text-foreground">
            No encontramos eventos
          </h3>

          <p className="mb-5.5 text-[13px]">
            Probá con otro artista, ciudad o categoría.
          </p>
        </div>
      )}
    </section>
  )
}