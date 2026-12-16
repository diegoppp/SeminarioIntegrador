import type { Evento, Event } from "@/features/events/types/events";
import { formatFullDate } from "@/lib/utils";

export function mapEventoToCard(event: Evento): Event {
  return {
    ...event,
    title: event.nombre,
    tag: event.tipoEvento?.nombre || event.tipoEventoNombre,
    color: "coral",
    category: event.tipoEvento?.nombre || event.tipoEventoNombre,
    artist: event.ubicacionEvento?.direccion || "",
    date: formatFullDate(event.fechaHoraInicio),
    price: 0,
    city: event.ubicacionEvento?.nombre || "",
    fullDate: formatFullDate(event.fechaHoraInicio),
    place:
      event.ubicacionEvento?.direccion || event.ubicacionEvento?.nombre || "",
  };
}
