import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import type {
  EventoParaOpinar,
  NuevaResena,
} from "@/features/reviews/types/reviews";

export function useMyReviews(authorized: boolean) {
  const [eventos, setEventos] = useState<EventoParaOpinar[]>([]);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      const res = await apiFetch("/resenas/mias");
      if (!res.ok) {
        setError(
          await apiErrorMessage(res, "No se pudieron cargar tus reseñas."),
        );
        return;
      }
      setEventos(await res.json());
      setError("");
    } catch {
      setError("No se pudo conectar con el servidor.");
    }
  }, []);

  useEffect(() => {
    if (authorized) void cargar();
  }, [authorized, cargar]);

  const publicar = async (eventoId: number, resena: NuevaResena) => {
    try {
      const res = await apiFetch(`/resenas/${eventoId}`, {
        method: "POST",
        body: JSON.stringify(resena),
      });
      if (!res.ok) {
        toast.error(
          await apiErrorMessage(res, "No se pudo publicar la reseña."),
        );
        return;
      }
      toast.success("¡Gracias! Tu reseña ya está publicada.");
      await cargar();
    } catch {
      toast.error("No se pudo conectar con el servidor. Intentalo de nuevo.");
    }
  };

  return { eventos, error, publicar };
}
