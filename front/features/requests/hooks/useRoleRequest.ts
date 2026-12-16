import { useCallback, useEffect, useState, type FormEvent } from "react";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import type {
  RolSolicitado,
  SolicitudRol,
} from "@/features/requests/types/solicitudes";

export function useRoleRequest(authorized: boolean) {
  const [rolSolicitado, setRolSolicitado] =
    useState<RolSolicitado>("PRODUCTOR");
  const [motivo, setMotivo] = useState("");
  const [solicitudes, setSolicitudes] = useState<SolicitudRol[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const cargarSolicitudes = useCallback(async () => {
    const res = await apiFetch("/solicitudes/mias");
    if (!res.ok) {
      throw new Error(
        await apiErrorMessage(res, "No se pudieron cargar las solicitudes"),
      );
    }
    setSolicitudes(await res.json());
  }, []);

  useEffect(() => {
    if (!authorized) return;

    let active = true;
    void cargarSolicitudes()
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
  }, [authorized, cargarSolicitudes]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const res = await apiFetch("/solicitudes", {
        method: "POST",
        body: JSON.stringify({
          rolSolicitado,
          motivo: motivo.trim() || undefined,
        }),
      });
      if (!res.ok) {
        setError(await apiErrorMessage(res, "No se pudo enviar la solicitud"));
        return;
      }
      setSuccess("Solicitud enviada correctamente.");
      setMotivo("");
      await cargarSolicitudes();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo conectar con el servidor.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const tienePendiente = solicitudes.some(
    (solicitud) => solicitud.estado === "PENDIENTE",
  );

  return {
    rolSolicitado,
    setRolSolicitado,
    motivo,
    setMotivo,
    solicitudes,
    loading,
    submitting,
    error,
    success,
    tienePendiente,
    handleSubmit,
  };
}
