import PrimaryAction from "@/components/ui/PrimaryAction";
import type { VentaResponse } from "@/features/checkout/types/checkout";
import { formatFullDate, formatPrice } from "@/lib/utils";

interface CheckoutSummaryProps {
  venta: VentaResponse;
  pagando: boolean;
  onPay: () => void;
}

export default function CheckoutSummary({
  venta,
  pagando,
  onPay,
}: CheckoutSummaryProps) {
  return (
    <aside className="h-fit rounded-lg border border-border bg-card p-6">
      <h2 className="text-sm font-semibold">Resumen</h2>
      <p className="mt-2 text-xs text-muted-foreground">
        {formatFullDate(venta.fechaVenta)}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-[15px]">
        <span>Total</span>
        <strong className="text-xl">
          {formatPrice(Number(venta.total) || 0)}
        </strong>
      </div>

      {venta.estado === "PENDIENTE_PAGO" && (
        <>
          <PrimaryAction
            className="mt-5 w-full"
            onClick={onPay}
            disabled={pagando}
          >
            {pagando ? "Conectando..." : "Pagar con Mercado Pago"}
          </PrimaryAction>
          <p className="mt-3 text-xs text-muted-foreground">
            Vas a ser redirigido a Mercado Pago. Podés pagar con el saldo de tu
            cuenta. La confirmación es automática.
          </p>
        </>
      )}
    </aside>
  );
}
