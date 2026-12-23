"use client";

import ExportMetricsButton from "@/features/organizer/components/ExportMetricsButton";
import OrganizerEventMetrics from "@/features/organizer/components/OrganizerEventMetrics";
import OrganizerMetricSummary from "@/features/organizer/components/OrganizerMetricSummary";
import RevenueByEventChart from "@/features/organizer/components/RevenueByEventChart";
import SalesByDayChart from "@/features/organizer/components/SalesByDayChart";
import PageLayout from "@/components/ui/PageLayout";
import { useOrganizerMetrics } from "@/features/organizer/hooks/useOrganizerMetrics";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";

export default function MetricasOrganizadorPage() {
  const authorized = useRequireAuth();
  const { metricas, loading, error } = useOrganizerMetrics(authorized);

  return (
    <PageLayout width="wide">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl tracking-tight">Métricas</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Resumen de tus eventos y entradas vendidas.
          </p>
        </div>
        {metricas && <ExportMetricsButton metricas={metricas} />}
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-400">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Cargando métricas...</p>
      ) : (
        metricas && (
          <>
            <OrganizerMetricSummary metricas={metricas} />
            <div className="mb-8 grid gap-4 lg:grid-cols-2">
              <SalesByDayChart ventasPorDia={metricas.ventasPorDia} />
              <RevenueByEventChart eventos={metricas.eventos} />
            </div>
            <OrganizerEventMetrics eventos={metricas.eventos} />
          </>
        )
      )}
    </PageLayout>
  );
}

