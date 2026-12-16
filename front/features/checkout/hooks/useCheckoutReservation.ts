import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import { getSession } from "@/lib/auth";
import type { CartItem } from "@/features/checkout/hooks/useCart";

interface UseCheckoutReservationOptions {
  cart: CartItem[];
  clearCart: () => void;
  closeCart: () => void;
}

export function useCheckoutReservation({
  cart,
  clearCart,
  closeCart,
}: UseCheckoutReservationOptions) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const reservar = useCallback(async () => {
    setError("");
    if (!cart.length) return;

    if (!getSession().isAuthenticated) {
      closeCart();
      router.push("/login");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch("/venta", {
        method: "POST",
        body: JSON.stringify({
          items: cart.map((item) => ({
            tarifaEntradaId: item.tarifa.id,
            cantidad: item.quantity,
          })),
        }),
      });
      if (!res.ok) {
        setError(
          await apiErrorMessage(res, "No se pudo reservar las entradas"),
        );
        return;
      }

      const venta: { id: string } = await res.json();
      clearCart();
      closeCart();
      router.push(`/checkout/${venta.id}`);
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  }, [cart, clearCart, closeCart, router]);

  return { error, loading, reservar };
}
