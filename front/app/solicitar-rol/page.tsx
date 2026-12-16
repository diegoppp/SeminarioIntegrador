"use client";

import PageLayout from "@/components/ui/PageLayout";
import RoleRequestForm from "@/features/requests/components/RoleRequestForm";
import RoleRequestList from "@/features/requests/components/RoleRequestList";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";
import { useRoleRequest } from "@/features/requests/hooks/useRoleRequest";

export default function SolicitarRolPage() {
  const authorized = useRequireAuth();
  const request = useRoleRequest(authorized);

  return (
    <PageLayout>
      <div className="mb-8">
        <h1 className="font-serif text-4xl tracking-tight">
          Convertite en organizador
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enviá tu solicitud para organizar o producir eventos. Un administrador
          va a revisar tu perfil y asignarte el rol correspondiente.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <RoleRequestForm
          rolSolicitado={request.rolSolicitado}
          motivo={request.motivo}
          submitting={request.submitting}
          disabled={request.tienePendiente}
          error={request.error}
          success={request.success}
          onRoleChange={request.setRolSolicitado}
          onReasonChange={request.setMotivo}
          onSubmit={request.handleSubmit}
        />
        <RoleRequestList
          solicitudes={request.solicitudes}
          loading={request.loading}
        />
      </div>
    </PageLayout>
  );
}
