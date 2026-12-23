import Link from "next/link";
import VentaStatusBadge from "@/features/checkout/components/VentaStatusBadge";
import AddToCalendarButton from "@/features/events/components/AddToCalendarButton";
import type { Evento } from "@/features/events/types/events";
import type { VentaResponse } from "@/features/checkout/types/checkout";
import { formatFullDate, formatPrice } from "@/lib/utils";

interface PurchaseCardProps {
  venta: VentaResponse;
}

function describirInicio(fechaHora: string) {
  return `${formatFullDate(fechaHora.slice(0, 19))}, ${fechaHora.slice(11, 16)} hs`;
}

function obtenerEventos(venta: VentaResponse) {
  const eventos = new Map<number, Evento>();
  for (const { evento } of venta.detalleVenta ?? []) {
    if (evento && evento.estadoEvento !== "CANCELADO") {
      eventos.set(evento.id, evento);
    }
  }
  return [...eventos.values()];
}

export default function PurchaseCard({ venta }: PurchaseCardProps) {
  const eventos = venta.estado === "PAGADA" ? obtenerEventos(venta) : [];

  return (
    <article className="rounded-lg border border-border bg-card">
      <Link href={`/checkout/${venta.id}`} className="block p-5 no-underline">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <VentaStatusBadge estado={venta.estado} />
            <p className="mt-2 text-xs text-muted-foreground">
              {venta.numeroVenta} · {formatFullDate(venta.fechaVenta)}
            </p>
          </div>
          <strong className="text-lg">
            {formatPrice(Number(venta.total) || 0)}
          </strong>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {venta.detalleVenta?.map((detalle) => {
            const entradasUsadas =
              detalle.entradas?.filter((entrada) => entrada.estado === "USADA")
                .length ?? 0;

            return (
              <span
                key={detalle.id}
                className="rounded border border-border px-2.5 py-1 text-xs text-muted-foreground"
              >
                {detalle.tarifaEntrada?.sector?.nombre || "General"} ×{" "}
                {detalle.cantidad}
                {detalle.entradas?.length
                  ? ` · ${entradasUsadas}/${detalle.entradas.length} usadas`
                  : ""}
              </span>
            );
          })}
        </div>
      </Link>

      {eventos.length > 0 && (
        <ul className="grid gap-3 border-t border-border px-5 py-4">
          {eventos.map((evento) => (
            <li
              key={evento.id}
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <strong className="block text-sm wrap-anywhere">
                  {evento.nombre}
                </strong>
                <span className="text-xs text-muted-foreground">
                  {describirInicio(evento.fechaHoraInicio)}
                </span>
              </div>
              <AddToCalendarButton evento={evento} />
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
