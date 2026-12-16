import { Check, X } from "lucide-react";
import SolicitudStatusBadge from "@/features/requests/components/SolicitudStatusBadge";
import type { SolicitudAdministrativa } from "@/features/requests/types/solicitudes";

interface AdminSolicitudCardProps {
  solicitud: SolicitudAdministrativa;
  busy: boolean;
  onResolve: (
    solicitud: SolicitudAdministrativa,
    estado: "APROBADA" | "RECHAZADA",
  ) => void;
}

export default function AdminSolicitudCard({
  solicitud,
  busy,
  onResolve,
}: AdminSolicitudCardProps) {
  return (
    <article
      className={`rounded-lg border bg-card p-5 ${
        solicitud.tipoSolicitud === "ROL"
          ? "border-sky-500/40"
          : solicitud.tipo === "CANCELAR"
            ? "border-red-500/40"
            : "border-amber-500/40"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs ${
              solicitud.tipoSolicitud === "ROL"
                ? "bg-sky-500/15 text-sky-400"
                : solicitud.tipo === "CANCELAR"
                  ? "bg-red-500/15 text-red-400"
                  : "bg-amber-500/15 text-amber-400"
            }`}
          >
            {solicitud.tipoSolicitud === "ROL"
              ? "Solicitud de rol"
              : solicitud.tipo === "CANCELAR"
                ? "Cancelación de evento"
                : "Cambio de evento"}
          </span>

          {solicitud.tipoSolicitud === "ROL" ? (
            <>
              <h2 className="mt-2 text-lg font-semibold">
                Solicita rol {solicitud.rolSolicitado}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {solicitud.usuario?.nombre} {solicitud.usuario?.apellido} ·{" "}
                {solicitud.usuario?.email}
              </p>
              {solicitud.usuario?.rol && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Rol actual: {solicitud.usuario.rol}
                </p>
              )}
              {solicitud.motivo && (
                <p className="mt-3 text-sm text-muted-foreground">
                  {solicitud.motivo}
                </p>
              )}
            </>
          ) : (
            <>
              <h2 className="mt-2 text-lg font-semibold">
                {solicitud.evento?.nombre ?? `Evento #${solicitud.eventoId}`}
              </h2>
              {solicitud.usuario && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {solicitud.usuario.nombre} {solicitud.usuario.apellido} ·{" "}
                  {solicitud.usuario.email}
                </p>
              )}
              <p className="mt-3 text-sm text-muted-foreground">
                {solicitud.motivo}
              </p>
              {solicitud.cambios && (
                <pre className="mt-3 overflow-auto rounded-md border border-border bg-background p-3 text-xs">
                  {JSON.stringify(solicitud.cambios, null, 2)}
                </pre>
              )}
            </>
          )}
        </div>
        <SolicitudStatusBadge estado={solicitud.estado} />
      </div>

      {solicitud.estado === "PENDIENTE" ? (
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => onResolve(solicitud, "APROBADA")}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-3 py-2 text-sm text-emerald-400 disabled:opacity-50"
          >
            <Check size={15} /> Aprobar
          </button>
          <button
            type="button"
            onClick={() => onResolve(solicitud, "RECHAZADA")}
            disabled={busy}
            className="inline-flex items-center gap-1 rounded-md bg-red-500/15 px-3 py-2 text-sm text-red-400 disabled:opacity-50"
          >
            <X size={15} /> Rechazar
          </button>
        </div>
      ) : (
        solicitud.comentarioAdmin && (
          <p className="mt-4 text-xs text-muted-foreground">
            Comentario: {solicitud.comentarioAdmin}
          </p>
        )
      )}
    </article>
  );
}
