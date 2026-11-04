'use client'

import { ArrowRight, Search } from 'lucide-react'
import { EventCard } from '@/components/EventCard'
import { mapEventoToCard } from '@/lib/mappers'
import Eyebrow from '@/components/ui/Eyebrow'
import Hero from '@/components/Hero'
import { useCart } from '@/hooks/useCart'
import { useEventCatalog } from '@/hooks/useEventCatalog'
import { usePageUI } from '@/hooks/usePageUI'
import { useEvent } from '@/hooks/useEvent'
import Benefits from '@/components/ui/Benefits'
import EventSelected from '@/components/EventSelected'
import CartSelected from '@/components/CartSelected'
import Header from '@/components/Header'
import EventCatalog from '@/components/EventCatalog'

export default function Page() {
  const { events, loading, error } = useEvent()
  const { query, setQuery, tipoEvento, setTipoEvento, filtered, availableTipos } = useEventCatalog(events)
  const { cart, cartOpen, count, total, addToCart, updateQuantity, openCart, closeCart } = useCart()
  const { selected, setSelected, menuOpen, setMenuOpen } = usePageUI()

  if (loading) {
    return <p className="p-10">Cargando eventos...</p>
  }
  if (error) {
    return <p className="p-10">Error: {error}</p>
  }

  return (
    <main className="min-h-screen">

      <Header
        count={count}
        menuOpen={menuOpen}
        openCart={openCart}
        setMenuOpen={setMenuOpen}
      />
      
      <>

        <Hero query={query} setQuery={setQuery} />

        <EventCatalog
          filtered={filtered}
          availableTipos={availableTipos}
          tipoEvento={tipoEvento}
          setTipoEvento={setTipoEvento}
          setSelected={setSelected}
        />

        <Benefits />
      </>

      {selected && (
        <EventSelected
          event={selected}
          onClose={() => setSelected(null)}
          onBuy={() => {
            addToCart(selected)
            setSelected(null)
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
          onCheckout={() => alert('Checkout simulado: tus entradas están listas para continuar.')}
        />
      )}
    </main>
  )
}
