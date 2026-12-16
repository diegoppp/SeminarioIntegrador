import { useState, useEffect, useCallback } from "react";
import { apiFetch, apiErrorMessage } from "@/lib/api";
import type { CreateEventoInput, Evento } from "@/features/events/types/events";

export type {
  CreateEventoInput,
  Entrada,
  Evento,
  Sector,
  TarifaEntrada,
  TipoEvento,
  UbicacionEvento,
} from "@/features/events/types/events";

export function useEvent() {
  const [events, setEvents] = useState<Evento[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/eventos");

      if (!res.ok) {
        const msg = await apiErrorMessage(res, "Error al cargar los eventos");
        throw new Error(msg);
      }

      const data: Evento[] = await res.json();
      setEvents(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error de conexión");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const createEvent = async (
    eventData: CreateEventoInput,
  ): Promise<Evento | null> => {
    setError(null);
    try {
      const res = await apiFetch("/eventos", {
        method: "POST",
        body: JSON.stringify(eventData),
      });

      if (!res.ok) {
        const msg = await apiErrorMessage(res, "No se pudo crear el evento");
        throw new Error(msg);
      }

      const newEvent: Evento = await res.json();
      setEvents((prev) => [...prev, newEvent]);
      return newEvent;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error de conexión");
      return null;
    }
  };

  const deleteEvent = async (id: number): Promise<boolean> => {
    setError(null);
    try {
      const res = await apiFetch(`/eventos/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const msg = await apiErrorMessage(res, "No se pudo eliminar el evento");
        throw new Error(msg);
      }

      setEvents((prev) => prev.filter((event) => event.id !== id));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error de conexión");
      return false;
    }
  };

  return {
    events,
    loading,
    error,
    refetch: fetchEvents,
    createEvent,
    deleteEvent,
  };
}
