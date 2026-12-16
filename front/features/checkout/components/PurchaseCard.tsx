import Link from "next/link";
import VentaStatusBadge from "@/features/checkout/components/VentaStatusBadge";
import type { VentaResponse } from "@/features/checkout/types/checkout";
import { formatFullDate, formatPrice } from "@/lib/utils";

interface PurchaseCardProps {
  venta: VentaResponse;
}

export default function PurchaseCard({ venta }: PurchaseCardProps) {
  return (
    <Link
      href={`/checkout/${venta.id}`}
      className="rounded-lg border border-border bg-card p-5 no-underline"
    >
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
  );
}
