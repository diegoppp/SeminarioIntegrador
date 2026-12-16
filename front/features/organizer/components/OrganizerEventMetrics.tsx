import { formatPrice } from "@/lib/utils";
import type { EventoMetrica } from "@/features/organizer/types/metrics";

interface OrganizerEventMetricsProps {
  eventos: EventoMetrica[];
}

export default function OrganizerEventMetrics({
  eventos,
}: OrganizerEventMetricsProps) {
  return (
    <section className="rounded-lg border border-border bg-card">
      <h2 className="border-b border-border px-5 py-4 text-lg font-semibold">
        Resultados por evento
      </h2>
      {eventos.length === 0 ? (
        <p className="p-5 text-sm text-muted-foreground">
          Todavía no tenés eventos para mostrar.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-5 py-3 font-medium">Evento</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 font-medium">Vendidas</th>
                <th className="px-5 py-3 font-medium">Usadas</th>
                <th className="px-5 py-3 font-medium">Ingresos brutos</th>
              </tr>
            </thead>
            <tbody>
              {eventos.map((evento) => (
                <tr
                  key={evento.eventoId}
                  className="border-b border-border last:border-0"
                >
                  <td className="px-5 py-4">
                    <strong className="block">{evento.nombre}</strong>
                    <span className="text-xs text-muted-foreground">
                      {new Date(evento.fechaHoraInicio).toLocaleDateString(
                        "es-AR",
                      )}
                    </span>
                  </td>
                  <td className="px-5 py-4">{evento.estadoEvento}</td>
                  <td className="px-5 py-4">{evento.entradasVendidas}</td>
                  <td className="px-5 py-4">{evento.entradasUsadas}</td>
                  <td className="px-5 py-4">
                    {formatPrice(evento.ingresosBrutos)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
