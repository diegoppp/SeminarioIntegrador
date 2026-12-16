"use client";

import AdminSolicitudCard from "@/features/requests/components/AdminSolicitudCard";
import PageLayout from "@/components/ui/PageLayout";
import { useAdminSolicitudes } from "@/features/requests/hooks/useAdminSolicitudes";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";

export default function AdminSolicitudesPage() {
  const authorized = useRequireAuth(true);
  const { solicitudes, loading, error, actionId, resolver } =
    useAdminSolicitudes(authorized);

  return (
    <PageLayout width="wide">
      <div className="mb-8">
        <h1 className="font-serif text-4xl tracking-tight">Solicitudes</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Revisá solicitudes de roles y cambios en eventos.
        </p>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="grid gap-4">
        {loading ? (
          <p className="text-sm text-muted-foreground">
            Cargando solicitudes...
          </p>
        ) : solicitudes.length === 0 ? (
          <p className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            No hay solicitudes pendientes.
          </p>
        ) : (
          solicitudes.map((solicitud) => (
            <AdminSolicitudCard
              key={`${solicitud.tipoSolicitud}-${solicitud.id}`}
              solicitud={solicitud}
              busy={actionId === solicitud.id}
              onResolve={resolver}
            />
          ))
        )}
      </div>
    </PageLayout>
  );
}
