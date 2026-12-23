"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import Eyebrow from "@/components/ui/Eyebrow";
import Header from "@/components/ui/Header";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";
import CartSelected from "@/features/checkout/components/CartSelected";
import { useCart } from "@/features/checkout/hooks/useCart";
import { useCheckoutReservation } from "@/features/checkout/hooks/useCheckoutReservation";
import { EventCard } from "@/features/events/components/EventCard";
import EventSelected from "@/features/events/components/EventSelected";
import { usePageUI } from "@/features/events/hooks/usePageUI";
import { mapEventoToCard } from "@/features/events/mappers";
import { useFavorites } from "@/features/favorites/hooks/useFavorites";

export default function MisFavoritosPage() {
  const authorized = useRequireAuth();
  const { favoritos, loading, error, esFavorito, toggleFavorito } =
    useFavorites();
  const {
    cart,
    cartOpen,
    count,
    total,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    openCart,
    closeCart,
  } = useCart();
  const { selected, setSelected, menuOpen, setMenuOpen } = usePageUI();
  const {
    error: checkoutError,
    loading: checkoutLoading,
    reservar,
  } = useCheckoutReservation({ cart, clearCart, closeCart });

  return (
    <main className="min-h-screen bg-background">
      <Header
        count={count}
        menuOpen={menuOpen}
        openCart={openCart}
        setMenuOpen={setMenuOpen}
        showCart
      />

      <div className="mx-auto max-w-300 px-5 py-10">
        <Eyebrow>Mi cuenta</Eyebrow>
        <h1 className="mt-2 font-serif text-4xl tracking-tight">
          Mis favoritos
        </h1>

        {checkoutError && (
          <p className="mt-5 text-sm text-red-400">{checkoutError}</p>
        )}

        {!authorized || loading ? (
          <p className="mt-6 text-sm text-muted-foreground">Cargando...</p>
        ) : error ? (
          <p className="mt-5 text-sm text-red-400">{error}</p>
        ) : favoritos.length === 0 ? (
          <div className="mt-8 rounded-lg border border-border bg-card p-10 text-center">
            <Heart size={28} className="mx-auto text-primary" />
            <p className="mt-3 text-sm text-muted-foreground">
              Todavía no guardaste eventos. Tocá el corazón de un evento para
              verlo acá.
            </p>
            <Link
              href="/#eventos"
              className="mt-4 inline-flex items-center gap-2 text-sm text-primary"
            >
              Descubrir eventos <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-3 gap-x-5 gap-y-10.5 max-[800px]:grid-cols-1 max-[800px]:gap-y-7.5">
            {favoritos.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onSelect={() => setSelected(mapEventoToCard(event))}
                esFavorito={esFavorito(event.id)}
                onToggleFavorito={() => void toggleFavorito(event)}
              />
            ))}
          </div>
        )}
      </div>

      {selected && (
        <EventSelected
          event={selected}
          onClose={() => setSelected(null)}
          onBuy={(tarifa, cantidad) => {
            addToCart(selected, tarifa, cantidad);
            setSelected(null);
          }}
        />
      )}

      {cartOpen && (
        <CartSelected
          cart={cart}
          count={count}
          total={total}
          onClose={closeCart}
          onUpdateQuantity={updateQuantity}
          onRemoveItem={removeItem}
          onCheckout={() => void reservar()}
        />
      )}

      {checkoutLoading && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-black/60 text-sm text-white">
          Reservando entradas...
        </div>
      )}
    </main>
  );
}
