'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { EventCard } from '@/components/EventCard'
import { useCart } from '@/hooks/useCart'
import { useEventCatalog } from '@/hooks/useEventCatalog'
import { usePageUI } from '@/hooks/usePageUI'
import { useEvent } from '@/hooks/useEvent'
import { apiErrorMessage, apiFetch } from '@/lib/api'
import { getSession } from '@/lib/auth'
import type { TarifaEntrada } from '@/hooks/useEvent'
import Hero from '@/components/Hero'
import Benefits from '@/components/ui/Benefits'
import EventSelected from '@/components/EventSelected'
import CartSelected from '@/components/CartSelected'
import Header from '@/components/Header'
import EventCatalog from '@/components/EventCatalog'

export default function Page() {
  const router = useRouter()
  const { events, loading, error } = useEvent()
  const { query, setQuery,tipoEvento, setTipoEvento, filtered, availableTipos } = useEventCatalog(events)
  const {
    cart, cartOpen, count, total, addToCart, updateQuantity, removeItem, clearCart, openCart, closeCart,
  } = useCart()
  const { selected, setSelected, menuOpen, setMenuOpen } = usePageUI()
  const [checkoutError, setCheckoutError] = useState('')
  const [checkoutLoading, setCheckoutLoading] = useState(false)

  if (loading) return <p className="p-10">Cargando eventos...</p>
  if (error) return <p className="p-10">Error: {error}</p>

  const irAlCheckout = async () => {
    setCheckoutError('')
    if (!cart.length) return

    const session = getSession()
    if (!session.isAuthenticated) {
      closeCart()
      router.push('/login')
      return
    }

    setCheckoutLoading(true)
    try {
      const res = await apiFetch('/venta', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map(item => ({
            tarifaEntradaId: item.tarifa.id,
            cantidad: item.quantity,
          })),
        }),
      })
      if (!res.ok) {
        setCheckoutError(await apiErrorMessage(res, 'No se pudo reservar las entradas'))
        return
      }
      const venta = await res.json()
      clearCart()
      closeCart()
      router.push(`/checkout/${venta.id}`)
    } catch {
      setCheckoutError('No se pudo conectar con el servidor.')
    } finally {
      setCheckoutLoading(false)
    }
  }

  return (
    <main className="min-h-screen">
      <Header
        count={count}
        menuOpen={menuOpen}
        openCart={openCart}
        setMenuOpen={setMenuOpen}
        showCart
      />

      {checkoutError && (
        <div className="mx-[5.5vw] mt-4 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {checkoutError}
        </div>
      )}

      <Hero query={query} setQuery={setQuery} />

      <EventCatalog
        filtered={filtered}
        availableTipos={availableTipos}
        tipoEvento={tipoEvento}
        setTipoEvento={setTipoEvento}
        setSelected={setSelected}
      />

      <Benefits />

      {selected && (
        <EventSelected
          event={selected}
          onClose={() => setSelected(null)}
          onBuy={(tarifa: TarifaEntrada, cantidad: number) => {
            addToCart(selected, tarifa, cantidad)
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
          onRemoveItem={removeItem}
          onCheckout={irAlCheckout}
        />
      )}

      {checkoutLoading && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-black/60 text-sm text-white">
          Reservando entradas...
        </div>
      )}
    </main>
  )
}
