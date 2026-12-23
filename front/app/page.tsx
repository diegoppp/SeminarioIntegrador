"use client";

import { EventCard } from "@/features/events/components/EventCard";
import { useCart } from "@/features/checkout/hooks/useCart";
import { useEventCatalog } from "@/features/events/hooks/useEventCatalog";
import { usePageUI } from "@/features/events/hooks/usePageUI";
import { useEvent } from "@/features/events/hooks/useEvent";
import type { TarifaEntrada } from "@/features/events/types/events";
import { useCheckoutReservation } from "@/features/checkout/hooks/useCheckoutReservation";
import Hero from "@/features/events/components/Hero";
import Benefits from "@/features/events/components/Benefits";
import EventSelected from "@/features/events/components/EventSelected";
import CartSelected from "@/features/checkout/components/CartSelected";
import Header from "@/components/ui/Header";
import EventCatalog from "@/features/events/components/EventCatalog";
import RecommendedEvents from "@/features/favorites/components/RecommendedEvents";
import { useFavorites } from "@/features/favorites/hooks/useFavorites";
import { useRecommendations } from "@/features/favorites/hooks/useRecommendations";

export default function Page() {
  const { events, loading, error } = useEvent();
  const {
    query,
    setQuery,
    tipoEventoSeleccionado,
    setTipoEventoSeleccionado,
    desde,
    setDesde,
    hasta,
    setHasta,
    precioMin,
    setPrecioMin,
    precioMax,
    setPrecioMax,
    limpiarFiltros,
    filtered,
    availableTipos,
  } = useEventCatalog(events);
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
  const {
    favoritos,
    loading: favoritosLoading,
    esFavorito,
    toggleFavorito,
    limpiarFavoritos,
  } = useFavorites();
  const recomendaciones = useRecommendations(favoritos, favoritosLoading);
  const { selected, setSelected, menuOpen, setMenuOpen } = usePageUI();
  const {
    error: checkoutError,
    loading: checkoutLoading,
    reservar,
  } = useCheckoutReservation({ cart, clearCart, closeCart });

  if (loading) return <p className="p-10">Cargando eventos...</p>;
  if (error) return <p className="p-10">Error: {error}</p>;

  return (
    <main className="min-h-screen">
      <Header
        count={count}
        menuOpen={menuOpen}
        openCart={openCart}
        setMenuOpen={setMenuOpen}
        showCart
        onLogout={limpiarFavoritos}
      />

      {checkoutError && (
        <div className="mx-[5.5vw] mt-4 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {checkoutError}
        </div>
      )}

      <Hero query={query} setQuery={setQuery} />

      {/* Mientras busca, los resultados van primero */}
      {!query.trim() && recomendaciones && (
        <RecommendedEvents
          recomendaciones={recomendaciones}
          setSelected={setSelected}
          esFavorito={esFavorito}
          onToggleFavorito={(event) => void toggleFavorito(event)}
        />
      )}

      <EventCatalog
        filtered={filtered}
        availableTipos={availableTipos}
        tipoEventoSeleccionado={tipoEventoSeleccionado}
        setTipoEventoSeleccionado={setTipoEventoSeleccionado}
        desde={desde}
        setDesde={setDesde}
        hasta={hasta}
        setHasta={setHasta}
        precioMin={precioMin}
        setPrecioMin={setPrecioMin}
        precioMax={precioMax}
        setPrecioMax={setPrecioMax}
        limpiarFiltros={limpiarFiltros}
        setSelected={setSelected}
        esFavorito={esFavorito}
        onToggleFavorito={(event) => void toggleFavorito(event)}
      />

      <Benefits />

      {selected && (
        <EventSelected
          event={selected}
          onClose={() => setSelected(null)}
          onBuy={(tarifa: TarifaEntrada, cantidad: number) => {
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
