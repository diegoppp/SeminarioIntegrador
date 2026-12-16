"use client";

import { useParams } from "next/navigation";
import CheckoutSummary from "@/features/checkout/components/CheckoutSummary";
import CheckoutTickets from "@/features/checkout/components/CheckoutTickets";
import Eyebrow from "@/components/ui/Eyebrow";
import PageLayout from "@/components/ui/PageLayout";
import { useCheckout } from "@/features/checkout/hooks/useCheckout";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";

export default function CheckoutPage() {
  const { id: ventaId } = useParams<{ id: string }>();
  const authorized = useRequireAuth();
  const { venta, loading, pagando, error, ahora, qrUrls, pagarConMercadoPago } =
    useCheckout(ventaId, authorized);

  const restante = venta?.fechaExpiracion
    ? Math.max(
        0,
        Math.ceil((new Date(venta.fechaExpiracion).getTime() - ahora) / 1000),
      )
    : 0;
  const minutos = String(Math.floor(restante / 60)).padStart(2, "0");
  const segundos = String(restante % 60).padStart(2, "0");

  return (
    <PageLayout>
      <Eyebrow>Finalizar compra</Eyebrow>
      <h1 className="mt-2 font-serif text-4xl tracking-tight">Tu reserva</h1>

      {error && (
        <p className="mt-4 rounded-md bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-muted-foreground">Cargando...</p>
      ) : !venta ? (
        <p className="mt-6 text-sm text-muted-foreground">
          No se encontró la compra.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <CheckoutTickets
            venta={venta}
            qrUrls={qrUrls}
            tiempoRestante={`${minutos}:${segundos}`}
          />
          <CheckoutSummary
            venta={venta}
            pagando={pagando}
            onPay={pagarConMercadoPago}
          />
        </div>
      )}
    </PageLayout>
  );
}
