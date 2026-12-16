import { useCallback, useEffect, useState } from "react";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import type { OrganizerEvent } from "@/features/organizer/types/events";

export function useOrganizerEvents(authorized: boolean) {
  const [eventos, setEventos] = useState<OrganizerEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargar = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/eventos/mios");
      if (!res.ok) {
        throw new Error(
          await apiErrorMessage(res, "No se pudieron cargar tus eventos"),
        );
      }
      setEventos(await res.json());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Error de conexión",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authorized) void cargar();
  }, [authorized, cargar]);

  const actualizarEvento = (
    eventoId: number,
    cambios: Partial<OrganizerEvent>,
  ) => {
    setEventos((current) =>
      current.map((evento) =>
        evento.id === eventoId ? { ...evento, ...cambios } : evento,
      ),
    );
  };

  const editarSeguro = async (evento: OrganizerEvent) => {
    setError("");
    setMensaje("");
    try {
      const res = await apiFetch(`/eventos/${evento.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          nombre: evento.nombre,
          descripcion: evento.descripcion,
        }),
      });
      if (!res.ok) {
        throw new Error(
          await apiErrorMessage(res, "No se pudo editar el evento"),
        );
      }
      setMensaje(`"${evento.nombre}" actualizado.`);
      await cargar();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Error de conexión",
      );
    }
  };

  const subirImagen = async (evento: OrganizerEvent, imagen: File) => {
    setError("");
    setMensaje("");
    const datosImagen = new FormData();
    datosImagen.append("imagen", imagen);
    try {
      const res = await apiFetch(`/eventos/${evento.id}/imagen`, {
        method: "POST",
        body: datosImagen,
      });
      if (!res.ok) {
        throw new Error(
          await apiErrorMessage(res, "No se pudo subir la imagen"),
        );
      }
      setMensaje(`Imagen de "${evento.nombre}" actualizada.`);
      await cargar();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Error de conexión",
      );
    }
  };

  const solicitarCancelacion = async (evento: OrganizerEvent) => {
    setError("");
    setMensaje("");
    const motivo = window.prompt("Indicá por qué querés cancelar el evento:");
    if (!motivo?.trim()) return;

    try {
      const res = await apiFetch("/solicitudes/evento", {
        method: "POST",
        body: JSON.stringify({
          eventoId: evento.id,
          tipo: "CANCELAR",
          motivo: motivo.trim(),
        }),
      });
      if (!res.ok) {
        throw new Error(
          await apiErrorMessage(res, "No se pudo enviar la solicitud"),
        );
      }
      setMensaje("Solicitud de cancelación enviada al administrador.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Error de conexión",
      );
    }
  };

  const cancelarSinVentas = async (evento: OrganizerEvent) => {
    setError("");
    setMensaje("");
    if (!window.confirm(`¿Querés cancelar "${evento.nombre}"?`)) return;

    try {
      const res = await apiFetch(`/eventos/${evento.id}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error(
          await apiErrorMessage(res, "No se pudo cancelar el evento"),
        );
      }
      setMensaje(`"${evento.nombre}" cancelado.`);
      await cargar();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Usá una solicitud de cancelación.",
      );
    }
  };

  const solicitarEdicion = async (evento: OrganizerEvent) => {
    setError("");
    setMensaje("");
    const fechaHoraInicio = window.prompt(
      "Nueva fecha y hora de inicio (AAAA-MM-DDTHH:mm):",
      new Date(evento.fechaHoraInicio).toISOString().slice(0, 16),
    );
    if (!fechaHoraInicio) return;
    const fechaHoraFin = window.prompt(
      "Nueva fecha y hora de fin (AAAA-MM-DDTHH:mm):",
      new Date(evento.fechaHoraFin).toISOString().slice(0, 16),
    );
    if (!fechaHoraFin) return;
    const motivo = window.prompt(
      "Indicá por qué necesitás modificar el evento:",
    );
    if (!motivo?.trim()) return;

    try {
      const res = await apiFetch("/solicitudes/evento", {
        method: "POST",
        body: JSON.stringify({
          eventoId: evento.id,
          tipo: "EDITAR",
          motivo: motivo.trim(),
          cambios: { fechaHoraInicio, fechaHoraFin },
        }),
      });
      if (!res.ok) {
        throw new Error(
          await apiErrorMessage(res, "No se pudo enviar la solicitud"),
        );
      }
      setMensaje("Solicitud de modificación enviada al administrador.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Error de conexión",
      );
    }
  };

  return {
    eventos,
    loading,
    error,
    mensaje,
    cargar,
    actualizarEvento,
    editarSeguro,
    subirImagen,
    solicitarCancelacion,
    cancelarSinVentas,
    solicitarEdicion,
  };
}
