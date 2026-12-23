import Eyebrow from "@/components/ui/Eyebrow";
import { EventCard } from "@/features/events/components/EventCard";
import { mapEventoToCard } from "@/features/events/mappers";
import type { Evento } from "@/features/events/types/events";
import type { Recomendaciones } from "@/features/favorites/types/recommendations";

interface RecommendedEventsProps {
  recomendaciones: Recomendaciones;
  setSelected: (event: ReturnType<typeof mapEventoToCard>) => void;
  esFavorito: (eventoId: number) => boolean;
  onToggleFavorito: (event: Evento) => void;
}

export default function RecommendedEvents({
  recomendaciones,
  setSelected,
  esFavorito,
  onToggleFavorito,
}: RecommendedEventsProps) {
  const { motivo, eventos } = recomendaciones;
  if (!eventos.length) return null;

  return (
    <section
      className="mx-auto max-w-310 px-10 pt-19 max-[800px]:px-5.5 max-[800px]:pt-13.75"
      aria-labelledby="te-puede-interesar"
    >
      <Eyebrow>
        {motivo === "favoritos"
          ? "Según los eventos que guardaste"
          : "Los más guardados por todos"}
      </Eyebrow>

      <h2
        id="te-puede-interesar"
        className="mb-8 mt-2.75 font-serif text-[47px] font-normal leading-none tracking-[-1.5px] max-[800px]:text-[38px]"
      >
        Te puede <em className="not-italic text-primary">interesar.</em>
      </h2>

      <div className="grid grid-cols-3 gap-x-5 gap-y-10.5 max-[800px]:grid-cols-1 max-[800px]:gap-y-7.5">
        {eventos.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onSelect={() => setSelected(mapEventoToCard(event))}
            esFavorito={esFavorito(event.id)}
            onToggleFavorito={() => onToggleFavorito(event)}
          />
        ))}
      </div>
    </section>
  );
}
