import type { Evento } from "@/features/events/types/events";

const ZONA_HORARIA = "America/Argentina/Buenos_Aires";
const TRES_HORAS_EN_MS = 3 * 60 * 60 * 1000;

function formatearFecha(fechaHora: string) {
  return fechaHora.slice(0, 19).replace(/[-:]/g, "");
}

export function eventoTerminado(evento: Evento) {
  const horaArgentina = Date.now() - TRES_HORAS_EN_MS;
  return new Date(evento.fechaHoraFin).getTime() < horaArgentina;
}

export function crearLinkGoogleCalendar(evento: Evento) {
  const lugar = [
    evento.ubicacionEvento?.nombre,
    evento.ubicacionEvento?.direccion,
  ]
    .filter(Boolean)
    .join(", ");

  const parametros = new URLSearchParams({
    action: "TEMPLATE",
    text: evento.nombre,
    dates: `${formatearFecha(evento.fechaHoraInicio)}/${formatearFecha(evento.fechaHoraFin)}`,
    ctz: ZONA_HORARIA,
    location: lugar,
    details: evento.descripcion,
  });

  return `https://calendar.google.com/calendar/render?${parametros}`;
}
