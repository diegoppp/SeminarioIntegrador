import { useEffect, useState } from "react";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import type { VentaResponse } from "@/features/checkout/types/checkout";

export function useMyPurchases(authorized: boolean) {
  const [ventas, setVentas] = useState<VentaResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authorized) return;

    let active = true;
    const cargar = async () => {
      try {
        const res = await apiFetch("/venta/mias");
        if (!res.ok) {
          throw new Error(
            await apiErrorMessage(res, "No se pudieron cargar tus compras"),
          );
        }
        if (active) setVentas(await res.json());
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

  return { ventas, loading, error };
}
