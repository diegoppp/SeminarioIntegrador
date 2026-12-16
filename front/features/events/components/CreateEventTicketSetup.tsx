"use client";

import type { FormEvent } from "react";
import type {
  SectorDraft,
  SectorOption,
} from "@/features/events/types/events";

interface CreateEventTicketSetupProps {
  sectores: SectorOption[];
  sectorForm: SectorDraft;
  sectorId: number | null;
  monto: string;
  error: string;
  mensaje: string;
  onSectorFormChange: (value: SectorDraft) => void;
  onSectorChange: (id: number | null) => void;
  onMontoChange: (value: string) => void;
  onCreateSector: (event: FormEvent<HTMLFormElement>) => void;
  onCreateTarifa: (event: FormEvent<HTMLFormElement>) => void;
}

export default function CreateEventTicketSetup({
  sectores,
  sectorForm,
  sectorId,
  monto,
  error,
  mensaje,
  onSectorFormChange,
  onSectorChange,
  onMontoChange,
  onCreateSector,
  onCreateTarifa,
}: CreateEventTicketSetupProps) {
  return (
    <section className="mt-6 grid gap-6 rounded-lg border border-border bg-card p-8 md:grid-cols-2">
      <form onSubmit={onCreateSector} className="grid gap-3">
        <h2 className="text-sm font-semibold">1. Crear sector</h2>
        <input
          value={sectorForm.nombre}
          onChange={(event) =>
            onSectorFormChange({ ...sectorForm, nombre: event.target.value })
          }
          placeholder="Ej. Platea"
          required
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
        />
        <input
          type="number"
          min={1}
          value={sectorForm.capacidad}
          onChange={(event) =>
            onSectorFormChange({ ...sectorForm, capacidad: event.target.value })
          }
          placeholder="Capacidad"
          required
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md border border-border bg-transparent px-4 py-2 text-sm"
        >
          Guardar sector
        </button>
      </form>

      <form onSubmit={onCreateTarifa} className="grid gap-3">
        <h2 className="text-sm font-semibold">2. Crear tarifa</h2>
        <select
          value={sectorId ?? ""}
          onChange={(event) =>
            onSectorChange(
              event.target.value ? Number(event.target.value) : null,
            )
          }
          required
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="" disabled>
            Seleccioná un sector
          </option>
          {sectores.map((sector) => (
            <option key={sector.id} value={sector.id}>
              {sector.nombre} ({sector.capacidad})
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          step="0.01"
          value={monto}
          onChange={(event) => onMontoChange(event.target.value)}
          placeholder="Precio de la entrada"
          required
          className="rounded-md border border-border bg-background px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          Guardar tarifa
        </button>
      </form>

      {error && <p className="text-sm text-red-400 md:col-span-2">{error}</p>}
      {mensaje && (
        <p className="text-sm text-emerald-400 md:col-span-2">{mensaje}</p>
      )}
    </section>
  );
}
