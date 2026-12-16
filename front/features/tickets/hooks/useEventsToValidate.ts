import { useEffect, useState } from "react";
import { apiErrorMessage, apiFetch } from "@/lib/api";

export interface EventValidationOption {
  id: number;
  nombre: string;
  estadoEvento: string;
}

export function useEventsToValidate(authorized: boolean) {
  const [eventos, setEventos] = useState<EventValidationOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authorized) return;

    let active = true;
    const cargar = async () => {
      try {
        const res = await apiFetch("/eventos/mios");
        if (!res.ok) {
          throw new Error(
            await apiErrorMessage(res, "No se pudieron cargar tus eventos"),
          );
        }
        const data: EventValidationOption[] = await res.json();
        if (active) {
          setEventos(
            data.filter(
              (evento) =>
                evento.estadoEvento !== "CANCELADO" &&
                evento.estadoEvento !== "FINALIZADO",
            ),
          );
        }
      } catch (requestError) {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Error de conexión",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void cargar();
    return () => {
      active = false;
    };
  }, [authorized]);

  return { eventos, loading, error };
}
