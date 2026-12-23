import { ArrowRight, Search } from "lucide-react";

import Eyebrow from "@/components/ui/Eyebrow";
import type { Evento } from "@/features/events/types/events";
import { EventCard } from "@/features/events/components/EventCard";
import { mapEventoToCard } from "@/features/events/mappers";

interface EventCatalogProps {
  filtered: Evento[];
  availableTipos: string[];
  tipoEventoSeleccionado: string;
  setTipoEventoSeleccionado: (tipo: string) => void;
  desde: string;
  setDesde: (valor: string) => void;
  hasta: string;
  setHasta: (valor: string) => void;
  precioMin: string;
  setPrecioMin: (valor: string) => void;
  precioMax: string;
  setPrecioMax: (valor: string) => void;
  limpiarFiltros: () => void;
  setSelected: (event: ReturnType<typeof mapEventoToCard>) => void;
  esFavorito: (eventoId: number) => boolean;
  onToggleFavorito: (event: Evento) => void;
}

export default function EventCatalog({
  filtered,
  availableTipos,
  tipoEventoSeleccionado,
  setTipoEventoSeleccionado,
  desde,
  setDesde,
  hasta,
  setHasta,
  precioMin,
  setPrecioMin,
  precioMax,
  setPrecioMax,
  limpiarFiltros,
  setSelected,
  esFavorito,
  onToggleFavorito,
}: EventCatalogProps) {
  const hayFiltros = Boolean(desde || hasta || precioMin || precioMax);
  const estiloCampo =
    "rounded-md border border-border bg-transparent px-3 py-2 text-[13px] text-foreground scheme-dark";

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
            <em className="not-italic text-primary">vas a querer perder.</em>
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
              aria-pressed={tipoEventoSeleccionado === item}
              className={`rounded-md border px-3.25 py-2.25 text-[13px] font-medium transition-colors ${
                tipoEventoSeleccionado === item
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-transparent bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              onClick={() => setTipoEventoSeleccionado(item)}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6.5 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Desde
          <input
            type="date"
            className={estiloCampo}
            value={desde}
            max={hasta || undefined}
            onChange={(e) => setDesde(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Hasta
          <input
            type="date"
            className={estiloCampo}
            value={hasta}
            min={desde || undefined}
            onChange={(e) => setHasta(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Precio mínimo
          <input
            type="number"
            min={0}
            placeholder="$ 0"
            className={estiloCampo}
            value={precioMin}
            onChange={(e) => setPrecioMin(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Precio máximo
          <input
            type="number"
            min={0}
            placeholder="Sin límite"
            className={estiloCampo}
            value={precioMax}
            onChange={(e) => setPrecioMax(e.target.value)}
          />
        </label>

        {hayFiltros && (
          <button
            type="button"
            className="px-2 py-2 text-[13px] text-primary underline"
            onClick={limpiarFiltros}
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {filtered.length ? (
        <div className="grid grid-cols-3 gap-x-5 gap-y-10.5 max-[800px]:grid-cols-1 max-[800px]:gap-y-7.5">
          {filtered.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onSelect={() => setSelected(mapEventoToCard(event))}
              esFavorito={esFavorito(event.id)}
              onToggleFavorito={() => onToggleFavorito(event)}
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
            Probá con otra búsqueda, categoría, fecha o precio.
          </p>
        </div>
      )}
    </section>
  );
}
