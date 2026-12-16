import type { ChangeEvent } from "react";
import { getEventImageUrl } from "@/lib/api";
import type { OrganizerEvent } from "@/features/organizer/types/events";

interface OrganizerEventCardProps {
  evento: OrganizerEvent;
  onChange: (eventoId: number, cambios: Partial<OrganizerEvent>) => void;
  onSave: (evento: OrganizerEvent) => void;
  onUploadImage: (evento: OrganizerEvent, imagen: File) => void;
  onRequestEdit: (evento: OrganizerEvent) => void;
  onCancelWithoutSales: (evento: OrganizerEvent) => void;
  onRequestCancel: (evento: OrganizerEvent) => void;
}

export default function OrganizerEventCard({
  evento,
  onChange,
  onSave,
  onUploadImage,
  onRequestEdit,
  onCancelWithoutSales,
  onRequestCancel,
}: OrganizerEventCardProps) {
  const imageUrl = getEventImageUrl(evento.imagenArchivo);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const imagen = event.target.files?.[0];
    if (imagen) onUploadImage(evento, imagen);
    event.currentTarget.value = "";
  };

  return (
    <article className="grid gap-4 rounded-lg border border-border bg-card p-5">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-2 text-sm">
          Nombre
          <input
            value={evento.nombre}
            onChange={(event) =>
              onChange(evento.id, { nombre: event.target.value })
            }
            className="rounded-md border border-border bg-background px-3 py-2"
          />
        </label>
        <label className="grid gap-2 text-sm">
          Imagen del evento
          {imageUrl && (
            <img
              src={imageUrl}
              alt={`Imagen de ${evento.nombre}`}
              className="h-32 w-full rounded-md object-cover"
            />
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            className="rounded-md border border-border bg-background px-3 py-2"
          />
          <span className="text-xs text-muted-foreground">
            JPEG, PNG o WebP; máximo 5 MB.
          </span>
        </label>
        <label className="grid gap-2 text-sm md:col-span-2">
          Descripción
          <textarea
            value={evento.descripcion}
            onChange={(event) =>
              onChange(evento.id, { descripcion: event.target.value })
            }
            rows={3}
            className="rounded-md border border-border bg-background px-3 py-2"
          />
        </label>
      </div>

      <p className="text-xs text-muted-foreground">
        {evento.tipoEventoNombre} ·{" "}
        {evento.ubicacionEvento?.nombre ?? "Sin ubicación"} ·{" "}
        {evento.estadoEvento}
      </p>
      <p className="text-sm">
        <strong className="text-emerald-400">
          {evento.entradasRestantes ?? 0}
        </strong>{" "}
        entradas restantes
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onSave(evento)}
          className="rounded-md border border-border px-3 py-2 text-sm"
        >
          Guardar datos básicos
        </button>
        <button
          type="button"
          onClick={() => onRequestEdit(evento)}
          className="rounded-md border border-primary px-3 py-2 text-sm text-primary"
        >
          Solicitar cambio de fecha
        </button>
        {evento.estadoEvento !== "CANCELADO" && (
          <>
            <button
              type="button"
              onClick={() => onCancelWithoutSales(evento)}
              className="rounded-md border border-red-500/40 px-3 py-2 text-sm text-red-400"
            >
              Cancelar sin ventas
            </button>
            <button
              type="button"
              onClick={() => onRequestCancel(evento)}
              className="rounded-md border border-amber-500/40 px-3 py-2 text-sm text-amber-400"
            >
              Solicitar cancelación
            </button>
          </>
        )}
      </div>
    </article>
  );
}
