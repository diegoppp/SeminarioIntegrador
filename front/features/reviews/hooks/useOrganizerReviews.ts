import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { ResenasOrganizador } from "@/features/reviews/types/reviews";

export function useOrganizerReviews(eventoId: number) {
  const [data, setData] = useState<ResenasOrganizador | null>(null);

  useEffect(() => {
    let active = true;
    const cargar = async () => {
      try {
        const res = await apiFetch(`/resenas/organizador/${eventoId}`);
        const resenas: ResenasOrganizador | null = res.ok
          ? await res.json()
          : null;
        if (active) setData(resenas);
      } catch {
        if (active) setData(null);
      }
    };

    void cargar();
    return () => {
      active = false;
    };
  }, [eventoId]);

  return data;
}
