import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { Evento } from "@/features/events/types/events";

const SESION_VENCIDA = "Tu sesión venció. Volvé a iniciar sesión.";

export function useFavorites() {
  const router = useRouter();
  const [favoritos, setFavoritos] = useState<Evento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Eventos que están esperando la respuesta del back
  const [guardando, setGuardando] = useState<number[]>([]);

  // Al abrir la pantalla, trae los favoritos del usuario
  useEffect(() => {
    if (!getSession().isAuthenticated) {
      setLoading(false);
      return;
    }

    let active = true;
    const cargar = async () => {
      try {
        const res = await apiFetch("/favoritos");
        if (!res.ok) {
          const mensaje =
            res.status === 401
              ? SESION_VENCIDA
              : await apiErrorMessage(
                  res,
                  "No se pudieron cargar tus favoritos.",
                );
          if (active) setError(mensaje);
          return;
        }
        const data: Evento[] = await res.json();
        if (active) setFavoritos(data);
      } catch {
        if (active) setError("No se pudo conectar con el servidor.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void cargar();
    return () => {
      active = false;
    };
  }, []);

  const idsFavoritos = useMemo(
    () => new Set(favoritos.map((evento) => evento.id)),
    [favoritos],
  );
  const esFavorito = (eventoId: number) => idsFavoritos.has(eventoId);

  // Si el evento ya es favorito lo quita; si no, lo agrega
  const toggleFavorito = async (evento: Evento) => {
    if (!getSession().isAuthenticated) {
      toast.info("Iniciá sesión para guardar tus favoritos.", {
        action: {
          label: "Iniciar sesión",
          onClick: () => router.push("/login"),
        },
      });
      return;
    }
    if (loading || guardando.includes(evento.id)) return;

    const quitar = esFavorito(evento.id);
    setGuardando((ids) => [...ids, evento.id]);
    try {
      const res = await apiFetch(`/favoritos/${evento.id}`, {
        method: quitar ? "DELETE" : "POST",
      });
      if (!res.ok) {
        toast.error(
          res.status === 401
            ? SESION_VENCIDA
            : await apiErrorMessage(res, "No se pudo guardar el cambio."),
        );
        return;
      }
      setFavoritos((actuales) =>
        quitar
          ? actuales.filter((favorito) => favorito.id !== evento.id)
          : [evento, ...actuales],
      );
      toast.success(quitar ? "Quitado de favoritos." : "Guardado en favoritos.");
    } catch {
      toast.error("No se pudo conectar con el servidor. Intentalo de nuevo.");
    } finally {
      setGuardando((ids) => ids.filter((id) => id !== evento.id));
    }
  };

  // Para que los corazones se vacíen al cerrar sesión
  const limpiarFavoritos = () => setFavoritos([]);

  return {
    favoritos,
    loading,
    error,
    esFavorito,
    toggleFavorito,
    limpiarFavoritos,
  };
}
