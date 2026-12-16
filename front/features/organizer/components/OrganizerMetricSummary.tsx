import { formatPrice } from "@/lib/utils";
import type { MetricasOrganizador } from "@/features/organizer/types/metrics";

interface OrganizerMetricSummaryProps {
  metricas: MetricasOrganizador;
}

export default function OrganizerMetricSummary({
  metricas,
}: OrganizerMetricSummaryProps) {
  return (
    <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <article className="rounded-lg border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">Eventos</p>
        <strong className="mt-2 block text-3xl">{metricas.totalEventos}</strong>
      </article>
      <article className="rounded-lg border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">Entradas vendidas</p>
        <strong className="mt-2 block text-3xl">
          {metricas.entradasVendidas}
        </strong>
      </article>
      <article className="rounded-lg border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">Entradas utilizadas</p>
        <strong className="mt-2 block text-3xl">
          {metricas.entradasUsadas}
        </strong>
      </article>
      <article className="rounded-lg border border-border bg-card p-5">
        <p className="text-sm text-muted-foreground">Ingresos brutos</p>
        <strong className="mt-2 block text-3xl">
          {formatPrice(metricas.ingresosBrutos)}
        </strong>
        <small className="mt-1 block text-muted-foreground">
          De ventas pagadas; no representa liquidaciones al organizador.
        </small>
      </article>
    </section>
  );
}
