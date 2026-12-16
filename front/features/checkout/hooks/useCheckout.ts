import { useCallback, useEffect, useRef, useState } from "react";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import type { VentaResponse } from "@/features/checkout/types/checkout";

export function useCheckout(ventaId: string, authorized: boolean) {
  const [venta, setVenta] = useState<VentaResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [pagando, setPagando] = useState(false);
  const [error, setError] = useState("");
  const [ahora, setAhora] = useState(Date.now());
  const [qrUrls, setQrUrls] = useState<Record<number, string>>({});
  const syncHecho = useRef(false);

  const cargar = useCallback(async () => {
    try {
      const res = await apiFetch(`/venta/${ventaId}`);
      if (!res.ok) {
        throw new Error(
          await apiErrorMessage(res, "No se pudo cargar la compra"),
        );
      }
      setVenta(await res.json());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Error de conexión",
      );
    } finally {
      setLoading(false);
    }
  }, [ventaId]);

  useEffect(() => {
    if (authorized) void cargar();
  }, [authorized, cargar]);

  useEffect(() => {
    const timer = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (venta?.estado !== "PENDIENTE_PAGO") return;

    const timer = setInterval(() => {
      void cargar();
    }, 5000);

    return () => clearInterval(timer);
  }, [venta?.estado, cargar]);

  useEffect(() => {
    if (!venta || syncHecho.current) return;

    const pago = new URLSearchParams(window.location.search).get("pago");
    const volvioDeMercadoPago = ["aprobado", "pendiente", "rechazado"].includes(
      pago ?? "",
    );
    if (!volvioDeMercadoPago || venta.estado === "PAGADA") return;

    syncHecho.current = true;
    void (async () => {
      try {
        const res = await apiFetch(
          `/pagos/mercadopago/sincronizar/${venta.id}`,
          { method: "POST" },
        );
        if (res.ok) setVenta(await res.json());
      } catch {
        // El polling continúa mientras la compra siga pendiente.
      }
    })();
  }, [venta]);

  useEffect(() => {
    if (venta?.estado !== "PAGADA") return;

    let active = true;
    const urls: Record<number, string> = {};
    const entradas =
      venta.detalleVenta?.flatMap((detalle) => detalle.entradas ?? []) ?? [];

    void Promise.all(
      entradas.map(async (entrada) => {
        try {
          const res = await apiFetch(
            `/venta/${venta.id}/entradas/${entrada.id}/qr`,
          );
          if (!res.ok) return;
          urls[entrada.id] = URL.createObjectURL(await res.blob());
        } catch {
          // Si falla la carga del QR, se muestra sólo el código.
        }
      }),
    ).then(() => {
      if (active) setQrUrls(urls);
    });

    return () => {
      active = false;
      Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
    };
  }, [venta]);

  const pagarConMercadoPago = async () => {
    setError("");
    setPagando(true);
    try {
      const res = await apiFetch(`/pagos/mercadopago/iniciar/${ventaId}`, {
        method: "POST",
      });
      if (!res.ok) {
        throw new Error(
          await apiErrorMessage(res, "No se pudo iniciar el pago"),
        );
      }

      const data = (await res.json()) as {
        urlCheckout?: string | null;
        yaPagada?: boolean;
      };
      if (data.yaPagada) {
        await cargar();
        return;
      }
      if (!data.urlCheckout) {
        throw new Error("Mercado Pago no devolvió una URL de pago");
      }

      window.location.href = data.urlCheckout;
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Error de conexión",
      );
      setPagando(false);
    }
  };

  return {
    venta,
    loading,
    pagando,
    error,
    ahora,
    qrUrls,
    pagarConMercadoPago,
  };
}
