import SolicitudStatusBadge from "@/features/requests/components/SolicitudStatusBadge";
import type { SolicitudRol } from "@/features/requests/types/solicitudes";

interface RoleRequestListProps {
  solicitudes: SolicitudRol[];
  loading: boolean;
}

export default function RoleRequestList({
  solicitudes,
  loading,
}: RoleRequestListProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-8">
      <h2 className="mb-4 text-lg font-semibold">Mis solicitudes</h2>
      {loading ? (
        <p className="text-sm text-muted-foreground">Cargando...</p>
      ) : solicitudes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Todavía no enviaste solicitudes.
        </p>
      ) : (
        <div className="grid gap-3">
          {solicitudes.map((solicitud) => (
            <div
              key={solicitud.id}
              className="rounded-md border border-border bg-background p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <strong className="text-sm">{solicitud.rolSolicitado}</strong>
                <SolicitudStatusBadge estado={solicitud.estado} showIcon />
              </div>
              {solicitud.motivo && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {solicitud.motivo}
                </p>
              )}
              {solicitud.comentarioAdmin && (
                <p className="mt-2 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Admin:</span>{" "}
                  {solicitud.comentarioAdmin}
                </p>
              )}
              <p className="mt-2 text-[11px] text-muted-foreground">
                {new Date(solicitud.fechaCreacion).toLocaleString("es-AR")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
