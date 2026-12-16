import { CheckCircle2, Clock3, Download, XCircle } from "lucide-react";
import type {
  EstadoEntrada,
  VentaResponse,
} from "@/features/checkout/types/checkout";
import { formatPrice } from "@/lib/utils";
import VentaStatusBadge from "@/features/checkout/components/VentaStatusBadge";

const estadoEntradaLabel: Record<EstadoEntrada, string> = {
  DISPONIBLE: "Disponible",
  RESERVADA: "Reservada",
  VENDIDA: "Sin usar",
  ANULADA: "Anulada",
  USADA: "Usada",
};

interface CheckoutTicketsProps {
  venta: VentaResponse;
  qrUrls: Record<number, string>;
  tiempoRestante: string;
}

export default function CheckoutTickets({
  venta,
  qrUrls,
  tiempoRestante,
}: CheckoutTicketsProps) {
  return (
    <section className="grid gap-4">
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <VentaStatusBadge estado={venta.estado} className="px-3" />
            <p className="mt-2 text-xs text-muted-foreground">
              {venta.numeroVenta}
            </p>
          </div>
          {venta.estado === "PENDIENTE_PAGO" && (
            <span className="flex items-center gap-2 text-sm text-amber-400">
              <Clock3 size={16} /> {tiempoRestante}
            </span>
          )}
        </div>

        <div className="mt-6 grid gap-3">
          {venta.detalleVenta?.map((detalle) => (
            <div
              key={detalle.id}
              className="rounded-md border border-border bg-background p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <strong className="text-sm">
                    {detalle.tarifaEntrada?.sector?.nombre ||
                      `Sector ${detalle.sectorId ?? ""}`}
                  </strong>
                  <p className="text-xs text-muted-foreground">
                    {detalle.cantidad} ×{" "}
                    {formatPrice(Number(detalle.precioUnitario) || 0)}
                  </p>
                </div>
                <strong className="text-sm">
                  {formatPrice(Number(detalle.subtotal) || 0)}
                </strong>
              </div>

              {!!detalle.entradas?.length && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {detalle.entradas.map((entrada) => (
                    <div
                      key={entrada.id}
                      className="flex flex-col items-center gap-2 rounded border border-border p-3"
                      title={entrada.estado}
                    >
                      {venta.estado === "PAGADA" && qrUrls[entrada.id] ? (
                        <img
                          src={qrUrls[entrada.id]}
                          alt={`QR de la entrada ${entrada.codigoQR?.slice(0, 8) ?? entrada.id}`}
                          className="h-28 w-28"
                        />
                      ) : null}
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {entrada.codigoQR?.slice(0, 8) || `E${entrada.id}`}
                      </span>
                      <span
                        className={`rounded-full px-2 py-1 text-[11px] font-medium ${
                          entrada.estado === "USADA"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {estadoEntradaLabel[entrada.estado]}
                      </span>
                      {venta.estado === "PAGADA" && qrUrls[entrada.id] ? (
                        <a
                          href={qrUrls[entrada.id]}
                          download={`entrada-${entrada.codigoQR?.slice(0, 8) ?? entrada.id}.png`}
                          className="inline-flex items-center gap-1 text-xs text-primary no-underline"
                        >
                          <Download size={13} /> Descargar QR
                        </a>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {venta.estado === "PAGADA" && (
        <div className="flex items-center gap-3 rounded-md bg-emerald-500/10 p-5 text-sm text-emerald-400">
          <CheckCircle2 size={20} /> ¡Pago aprobado! Tus entradas están
          confirmadas. Descargá tus QR o revisá tu correo.
        </div>
      )}
      {venta.estado === "CANCELADA" && (
        <div className="flex items-center gap-3 rounded-md bg-red-500/10 p-5 text-sm text-red-400">
          <XCircle size={20} /> La compra fue cancelada y las entradas
          liberadas.
        </div>
      )}
    </section>
  );
}
