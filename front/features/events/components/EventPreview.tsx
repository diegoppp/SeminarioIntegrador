"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Image as ImageIcon, MapPin } from "lucide-react";
import Eyebrow from "@/components/ui/Eyebrow";
import { formatDay, formatFullDate, formatMonth } from "@/lib/utils";
import type {
  CreateEventDraft,
  EventLocationDraft,
} from "@/features/events/types/events";

interface EventPreviewProps {
  form: CreateEventDraft;
  ubicacion: EventLocationDraft;
  imagenArchivo: File | null;
}

function describirMomento(fecha: string, hora: string) {
  if (!fecha) return "A confirmar";
  const dia = formatFullDate(`${fecha}T00:00`);
  return hora ? `${dia}, ${hora} hs` : dia;
}

export default function EventPreview({
  form,
  ubicacion,
  imagenArchivo,
}: EventPreviewProps) {
  const [imagenUrl, setImagenUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!imagenArchivo) {
      setImagenUrl(null);
      return;
    }

    const url = URL.createObjectURL(imagenArchivo);
    setImagenUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imagenArchivo]);

  const nombre = form.nombre.trim() || "Nombre de tu evento";
  const descripcion =
    form.descripcion.trim() || "Acá va la descripción de tu evento";
  const lugar = ubicacion.nombre.trim() || "Lugar a confirmar";
  const fecha = form.fechaInicio ? `${form.fechaInicio}T00:00` : "";
  const dia = fecha ? formatDay(fecha) : "--";
  const mes = fecha ? formatMonth(fecha) : "---";

  return (
    <aside aria-label="Vista previa del evento" className="lg:sticky lg:top-6">
      <Eyebrow>Así lo ve tu público</Eyebrow>

      <article className="mt-3 rounded-lg border border-border bg-card p-4">
        <div className="relative h-52 w-full overflow-hidden rounded-md bg-[#ddd]">
          {imagenUrl ? (
            <img
              className="h-full w-full object-cover"
              src={imagenUrl}
              alt={nombre}
            />
          ) : (
            <div className="grid h-full place-items-center content-center gap-2 text-[#797b77]">
              <ImageIcon size={34} aria-hidden="true" />
              <span className="text-xs">Acá va tu imagen</span>
            </div>
          )}
          <span className="absolute left-3.25 top-3.25 rounded-md border border-primary bg-primary px-3.25 py-2.25 text-[13px] font-medium text-primary-foreground">
            {form.tipoEventoNombre}
          </span>
          <div className="absolute bottom-3 left-3.25 grid h-12 w-11.25 place-items-center rounded-sm bg-card p-1.25 leading-none">
            <strong className="text-lg">{dia}</strong>
            <span className="text-[10px] font-bold text-primary">{mes}</span>
          </div>
        </div>

        <div className="flex items-start justify-between gap-2.5 pb-3.25 pt-4">
          <div className="min-w-0">
            <Eyebrow>{form.tipoEventoNombre}</Eyebrow>
            <h3 className="mb-1 mt-1.25 wrap-break-word text-lg tracking-[-0.4px]">
              {nombre}
            </h3>
            <p className="m-0 wrap-break-word text-xs text-[#797b77]">
              {descripcion.slice(0, 60)}
              {descripcion.length > 60 ? "..." : ""}
            </p>
          </div>
          <strong className="whitespace-nowrap pt-4.75 text-xs">
            Precio a definir
          </strong>
        </div>

        <div className="flex gap-3.75 border-t border-[#e1e0da] pt-2.75 text-[11px] text-[#7a7c78]">
          <span className="flex min-w-0 items-center gap-1.25">
            <MapPin size={14} className="shrink-0" />
            <span className="min-w-0 wrap-break-word">{lugar}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1.25">
            <CalendarDays size={14} />
            {fecha ? `${dia} ${mes}` : "Fecha a confirmar"}
          </span>
        </div>
      </article>

      <dl className="mt-4 grid gap-1.5 text-xs text-muted-foreground">
        <div className="flex gap-2">
          <dt className="font-semibold text-foreground">Empieza:</dt>
          <dd>{describirMomento(form.fechaInicio, form.horaInicio)}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="font-semibold text-foreground">Termina:</dt>
          <dd>{describirMomento(form.fechaFin, form.horaFin)}</dd>
        </div>
      </dl>

      <p className="mt-3 text-xs text-muted-foreground">
        El precio lo cargás después de crear el evento.
      </p>
    </aside>
  );
}
