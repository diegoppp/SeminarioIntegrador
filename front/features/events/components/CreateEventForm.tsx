"use client";

import { type ChangeEvent, type FormEvent } from "react";
import { Image as ImageIcon, Tag } from "lucide-react";
import EventLocationFields from "@/features/events/components/EventLocationFields";
import type {
  CreateEventDraft,
  EventLocationDraft,
} from "@/features/events/types/events";

interface CreateEventFormProps {
  form: CreateEventDraft;
  imagenArchivo: File | null;
  ubicacion: EventLocationDraft;
  busy: boolean;
  errorLocal: string;
  success: string;
  onChange: (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => void;
  onLocationChange: (value: EventLocationDraft) => void;
  onImageChange: (file: File | null) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function CreateEventForm({
  form,
  imagenArchivo,
  ubicacion,
  busy,
  errorLocal,
  success,
  onChange,
  onLocationChange,
  onImageChange,
  onSubmit,
}: CreateEventFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid gap-6 rounded-lg border border-border bg-card p-8"
    >
      <div className="grid gap-2">
        <label className="flex items-center gap-2 text-sm">
          <Tag size={16} />
          Nombre del evento
        </label>
        <input
          name="nombre"
          value={form.nombre}
          onChange={onChange}
          required
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-2">
        <label className="text-sm">Descripción</label>
        <textarea
          name="descripcion"
          value={form.descripcion}
          onChange={onChange}
          required
          rows={4}
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <fieldset className="grid gap-3 rounded-md border border-border p-4">
          <legend className="px-1 text-sm font-medium">
            Inicio del evento
          </legend>
          <label className="grid gap-2 text-sm">
            Fecha
            <input
              type="date"
              name="fechaInicio"
              value={form.fechaInicio}
              onChange={onChange}
              required
              className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </label>
          <label className="grid gap-2 text-sm">
            Hora
            <input
              type="time"
              name="horaInicio"
              value={form.horaInicio}
              onChange={onChange}
              required
              className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </label>
        </fieldset>
        <fieldset className="grid gap-3 rounded-md border border-border p-4">
          <legend className="px-1 text-sm font-medium">Fin del evento</legend>
          <label className="grid gap-2 text-sm">
            Fecha
            <input
              type="date"
              name="fechaFin"
              value={form.fechaFin}
              onChange={onChange}
              required
              className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </label>
          <label className="grid gap-2 text-sm">
            Hora
            <input
              type="time"
              name="horaFin"
              value={form.horaFin}
              onChange={onChange}
              required
              className="rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </label>
        </fieldset>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <label className="text-sm">Tipo de evento</label>
          <select
            name="tipoEventoNombre"
            value={form.tipoEventoNombre}
            onChange={onChange}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="Concierto">Concierto</option>
            <option value="Teatro">Teatro</option>
            <option value="Deportivo">Deportivo</option>
            <option value="Festival">Festival</option>
            <option value="Otros">Otros</option>
          </select>
        </div>
        <div className="grid gap-2">
          <label className="text-sm">Estado</label>
          <select
            name="estadoEvento"
            value={form.estadoEvento}
            onChange={onChange}
            className="rounded-md border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="ACTIVO">ACTIVO</option>
            <option value="INACTIVO">INACTIVO</option>
          </select>
        </div>
      </div>

      <EventLocationFields value={ubicacion} onChange={onLocationChange} />

      <div className="grid gap-2">
        <label className="flex items-center gap-2 text-sm">
          <ImageIcon size={16} />
          Imagen del evento (opcional)
        </label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => onImageChange(event.target.files?.[0] ?? null)}
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
        />
        <span className="text-xs text-muted-foreground">
          JPEG, PNG o WebP; máximo 5 MB.
        </span>
      </div>

      {errorLocal && (
        <p role="alert" className="text-sm text-red-400">
          {errorLocal}
        </p>
      )}
      {success && <p className="text-sm text-emerald-400">{success}</p>}

      <button
        type="submit"
        disabled={busy}
        className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {busy ? "Creando..." : "Crear evento"}
      </button>
    </form>
  );
}
