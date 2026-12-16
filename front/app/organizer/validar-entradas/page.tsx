"use client";

import { useState } from "react";
import TicketCamera from "@/features/tickets/components/TicketCamera";
import PageLayout from "@/components/ui/PageLayout";
import { useEventsToValidate } from "@/features/tickets/hooks/useEventsToValidate";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";
import { useTicketScanner } from "@/features/tickets/hooks/useTicketScanner";

export default function ValidarEntradasPage() {
  const authorized = useRequireAuth();
  const {
    eventos,
    loading,
    error: eventosError,
  } = useEventsToValidate(authorized);
  const [eventoId, setEventoId] = useState("");
  const scanner = useTicketScanner(eventoId);
  const eventoSeleccionado = eventos.find(
    (evento) => evento.id === Number(eventoId),
  );

  return (
    <PageLayout width="wide">
      <div className="mb-8">
        <h1 className="font-serif text-4xl tracking-tight">Validar entradas</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Elegí el evento y escaneá el QR para confirmar el acceso.
        </p>
      </div>

      {(eventosError || scanner.error) && (
        <p
          role="alert"
          className="mb-4 rounded-md bg-red-500/10 p-3 text-sm text-red-400"
        >
          {eventosError || scanner.error}
        </p>
      )}

      <section className="grid gap-5 rounded-lg border border-border bg-card p-5">
        <label className="grid gap-2 text-sm">
          Evento
          <select
            value={eventoId}
            onChange={(event) => {
              setEventoId(event.target.value);
              scanner.reset();
            }}
            disabled={loading || eventos.length === 0}
            className="rounded-md border border-border bg-background px-3 py-2"
          >
            <option value="">
              {loading ? "Cargando eventos..." : "Seleccioná un evento"}
            </option>
            {eventos.map((evento) => (
              <option key={evento.id} value={evento.id}>
                {evento.nombre}
              </option>
            ))}
          </select>
        </label>

        {!loading && eventos.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No tenés eventos disponibles para validar.
          </p>
        )}

        {eventoSeleccionado && (
          <TicketCamera
            videoRef={scanner.videoRef}
            escaneando={scanner.escaneando}
            validando={scanner.validando}
            onStart={scanner.iniciarEscaneo}
            onStop={scanner.detenerEscaneo}
          />
        )}
      </section>

      {scanner.resultado && (
        <div
          role="status"
          className="mt-5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-5 text-emerald-400"
        >
          <strong className="block text-lg">Entrada válida</strong>
          <span>{scanner.resultado.mensaje}</span>
          <span className="mt-1 block text-sm">
            {scanner.resultado.eventoNombre} · Entrada{" "}
            {scanner.resultado.entradaId}
          </span>
        </div>
      )}
    </PageLayout>
  );
}
