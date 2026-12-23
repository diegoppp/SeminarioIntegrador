import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { Evento } from "@/features/events/types/events";
import type { Recomendaciones } from "@/features/favorites/types/recommendations";

/**
 * Trae los eventos recomendados y los vuelve a pedir cada vez que cambian los
 * favoritos. Si algo falla devuelve null: la sección no se muestra y el resto
 * del inicio sigue funcionando.
 */
export function useRecommendations(
  favoritos: Evento[],
  favoritosLoading: boolean,
) {
  const [recomendaciones, setRecomendaciones] =
    useState<Recomendaciones | null>(null);

  useEffect(() => {
    if (favoritosLoading) return;
    if (!getSession().isAuthenticated) {
      setRecomendaciones(null);
      return;
    }

    // Si los favoritos cambian de nuevo, se ignora la respuesta anterior
    let active = true;
    const cargar = async () => {
      try {
        const res = await apiFetch("/favoritos/recomendaciones");
        const data: Recomendaciones | null = res.ok ? await res.json() : null;
        if (active) setRecomendaciones(data);
      } catch {
        if (active) setRecomendaciones(null);
      }
    };

    void cargar();
    return () => {
      active = false;
    };
  }, [favoritos, favoritosLoading]);

  return recomendaciones;
}
