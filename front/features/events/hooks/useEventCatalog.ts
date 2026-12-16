import { useMemo, useState } from "react";
import type { Evento } from "@/features/events/types/events";

export function useEventCatalog(events: Evento[]) {
  const [query, setQuery] = useState("");
  const [tipoEventoSeleccionado, setTipoEventoSeleccionado] = useState("Todos");

  const filtered = useMemo(
    () =>
      events.filter((evento) => {
        const coincideTipo =
          tipoEventoSeleccionado === "Todos" ||
          (evento.tipoEvento?.nombre || evento.tipoEventoNombre) ===
            tipoEventoSeleccionado;

        const textoBusqueda = [
          evento.nombre,
          evento.descripcion,
          evento.tipoEvento?.nombre || evento.tipoEventoNombre,
          evento.ubicacionEvento?.nombre || "",
          evento.ubicacionEvento?.direccion || "",
        ]
          .join(" ")
          .toLowerCase();

        const coincideBusqueda = textoBusqueda.includes(
          query.toLowerCase().trim(),
        );

        return coincideTipo && coincideBusqueda;
      }),
    [events, query, tipoEventoSeleccionado],
  );

  const availableTipos = useMemo(() => {
    const set = new Set<string>();
    events.forEach((evento) => {
      const nombre = evento.tipoEvento?.nombre || evento.tipoEventoNombre;
      if (nombre) set.add(nombre);
    });
    return ["Todos", ...Array.from(set).sort()];
  }, [events]);

  return {
    query,
    setQuery,
    tipoEventoSeleccionado,
    setTipoEventoSeleccionado,
    filtered,
    availableTipos,
  };
}
