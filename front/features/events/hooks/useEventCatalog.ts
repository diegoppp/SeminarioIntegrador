import { useMemo, useState } from "react";
import type { Evento } from "@/features/events/types/events";

export function useEventCatalog(events: Evento[]) {
  const [query, setQuery] = useState("");
  const [tipoEventoSeleccionado, setTipoEventoSeleccionado] = useState("Todos");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [precioMin, setPrecioMin] = useState("");
  const [precioMax, setPrecioMax] = useState("");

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

        // Filtro por fecha
        const fecha = new Date(evento.fechaHoraInicio);
        const coincideFecha =
          (!desde || fecha >= new Date(`${desde}T00:00:00`)) &&
          (!hasta || fecha <= new Date(`${hasta}T23:59:59`));

        // Filtro por precio
        const coincidePrecio =
          (!precioMin && !precioMax) ||
          (evento.tarifasEntrada ?? []).some((tarifa) => {
            const monto = Number(tarifa.monto);
            return (
              (!precioMin || monto >= Number(precioMin)) &&
              (!precioMax || monto <= Number(precioMax))
            );
          });

        return (
          coincideTipo && coincideBusqueda && coincideFecha && coincidePrecio
        );
      }),
    [
      events,
      query,
      tipoEventoSeleccionado,
      desde,
      hasta,
      precioMin,
      precioMax,
    ],
  );

  const availableTipos = useMemo(() => {
    const set = new Set<string>();
    events.forEach((evento) => {
      const nombre = evento.tipoEvento?.nombre || evento.tipoEventoNombre;
      if (nombre) set.add(nombre);
    });
    return ["Todos", ...Array.from(set).sort()];
  }, [events]);

  const limpiarFiltros = () => {
    setDesde("");
    setHasta("");
    setPrecioMin("");
    setPrecioMax("");
  };

  return {
    query,
    setQuery,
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
    filtered,
    availableTipos,
  };
}