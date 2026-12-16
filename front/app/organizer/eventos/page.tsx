"use client";

import Link from "next/link";
import OrganizerEventCard from "@/features/organizer/components/OrganizerEventCard";
import PageLayout from "@/components/ui/PageLayout";
import { useOrganizerEvents } from "@/features/organizer/hooks/useOrganizerEvents";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";

export default function MisEventosPage() {
  const authorized = useRequireAuth();
  const organizerEvents = useOrganizerEvents(authorized);

  return (
    <PageLayout width="wide">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl tracking-tight">Mis eventos</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Editá datos básicos o solicitá cambios sensibles.
          </p>
        </div>
        <Link
          href="/organizer/create"
          className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground no-underline"
        >
          Crear evento
        </Link>
      </div>

      {organizerEvents.error && (
        <p role="alert" className="mb-4 text-sm text-red-400">
          {organizerEvents.error}
        </p>
      )}
      {organizerEvents.mensaje && (
        <p role="status" className="mb-4 text-sm text-emerald-400">
          {organizerEvents.mensaje}
        </p>
      )}

      {organizerEvents.loading ? (
        <p className="text-sm text-muted-foreground">Cargando eventos...</p>
      ) : organizerEvents.eventos.length === 0 ? (
        <p className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
          Todavía no tenés eventos.
        </p>
      ) : (
        <div className="grid gap-4">
          {organizerEvents.eventos.map((evento) => (
            <OrganizerEventCard
              key={evento.id}
              evento={evento}
              onChange={organizerEvents.actualizarEvento}
              onSave={organizerEvents.editarSeguro}
              onUploadImage={organizerEvents.subirImagen}
              onRequestEdit={organizerEvents.solicitarEdicion}
              onCancelWithoutSales={organizerEvents.cancelarSinVentas}
              onRequestCancel={organizerEvents.solicitarCancelacion}
            />
          ))}
        </div>
      )}
    </PageLayout>
  );
}
