import { useEffect, useState } from "react";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import type { MetricasOrganizador } from "@/features/organizer/types/metrics";

export function useOrganizerMetrics(authorized: boolean) {
  const [metricas, setMetricas] = useState<MetricasOrganizador | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authorized) return;

    let active = true;
    const cargar = async () => {
      try {
        const res = await apiFetch("/eventos/mis-metricas");
        if (!res.ok) {
          throw new Error(
            await apiErrorMessage(res, "No se pudieron cargar las métricas"),
          );
        }
        if (active) setMetricas(await res.json());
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

  return { metricas, loading, error };
}
