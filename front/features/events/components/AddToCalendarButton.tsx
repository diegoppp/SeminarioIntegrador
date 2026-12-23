import { CalendarPlus } from "lucide-react";
import {
  crearLinkGoogleCalendar,
  eventoTerminado,
} from "@/features/events/googleCalendar";
import type { Evento } from "@/features/events/types/events";
import { cn } from "@/lib/utils";

interface AddToCalendarButtonProps {
  evento: Evento;
  className?: string;
}

export default function AddToCalendarButton({
  evento,
  className = "",
}: AddToCalendarButtonProps) {
  if (eventoTerminado(evento)) return null;

  return (
    <a
      href={crearLinkGoogleCalendar(evento)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Agregar ${evento.nombre} a mi calendario (se abre en otra pestaña)`}
      className={cn(
        "inline-flex items-center gap-2 rounded-md border border-border px-4 py-2.5 text-xs font-semibold text-foreground no-underline hover:border-primary",
        className,
      )}
    >
      <CalendarPlus size={16} className="text-primary" aria-hidden="true" />
      Agregar a mi calendario
    </a>
  );
}
