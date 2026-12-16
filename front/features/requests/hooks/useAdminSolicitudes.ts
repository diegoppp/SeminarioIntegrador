import { useCallback, useEffect, useState } from "react";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import type {
  SolicitudAdministrativa,
  SolicitudEvento,
  SolicitudRol,
} from "@/features/requests/types/solicitudes";

export function useAdminSolicitudes(authorized: boolean) {
  const [solicitudes, setSolicitudes] = useState<SolicitudAdministrativa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    const [resRoles, resEventos] = await Promise.all([
      apiFetch("/solicitudes"),
      apiFetch("/solicitudes/evento"),
    ]);

    if (!resRoles.ok) {
      throw new Error(
        await apiErrorMessage(
          resRoles,
          "No se pudieron cargar las solicitudes de rol",
        ),
      );
    }
    if (!resEventos.ok) {
      throw new Error(
        await apiErrorMessage(
          resEventos,
          "No se pudieron cargar las solicitudes de eventos",
        ),
      );
    }

    const solicitudesRol: Omit<SolicitudRol, "tipoSolicitud">[] =
      await resRoles.json();
    const solicitudesEvento: Omit<SolicitudEvento, "tipoSolicitud">[] =
      await resEventos.json();

    setSolicitudes(
      [
        ...solicitudesRol.map((solicitud) => ({
          ...solicitud,
          tipoSolicitud: "ROL" as const,
        })),
        ...solicitudesEvento.map((solicitud) => ({
          ...solicitud,
          tipoSolicitud: "EVENTO" as const,
        })),
      ].sort(
        (a, b) =>
          new Date(b.fechaCreacion).getTime() -
          new Date(a.fechaCreacion).getTime(),
      ),
    );
  }, []);

  useEffect(() => {
    if (!authorized) return;

    let active = true;
    void cargar()
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "No se pudieron cargar las solicitudes",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authorized, cargar]);

  const resolver = async (
    solicitud: SolicitudAdministrativa,
    estado: "APROBADA" | "RECHAZADA",
  ) => {
    setActionId(solicitud.id);
    setError("");
    try {
      const comentarioAdmin =
        estado === "RECHAZADA"
          ? window.prompt("Motivo del rechazo:")
          : undefined;
      const path =
        solicitud.tipoSolicitud === "ROL"
          ? `/solicitudes/${solicitud.id}/resolver`
          : `/solicitudes/evento/${solicitud.id}/resolver`;
      const res = await apiFetch(path, {
        method: "PATCH",
        body: JSON.stringify({
          estado,
          comentarioAdmin: comentarioAdmin?.trim() || undefined,
        }),
      });
      if (!res.ok) {
        setError(
          await apiErrorMessage(res, "No se pudo resolver la solicitud"),
        );
        return;
      }
      await cargar();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setActionId(null);
    }
  };

  return { solicitudes, loading, error, actionId, resolver };
}
