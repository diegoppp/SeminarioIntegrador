import { useMemo, useState } from 'react'
import type { Event } from '@/components/EventCard'
import type { TarifaEntrada } from '@/hooks/useEvent'

export interface CartItem {
  event: Event
  tarifa: TarifaEntrada
  quantity: number
}

function precioTarifa(tarifa: TarifaEntrada) {
  const precio = Number(tarifa.monto)
  return Number.isNaN(precio) ? 0 : precio
}

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)

  const count = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart])
  const total = useMemo(
    () => cart.reduce((sum, item) => sum + precioTarifa(item.tarifa) * item.quantity, 0),
    [cart],
  )

  const addToCart = (event: Event, tarifa: TarifaEntrada, quantity = 1) => {
    setCart(current => {
      const found = current.find(x => x.tarifa.id === tarifa.id)
      if (found) {
        return current.map(x =>
          x.tarifa.id === tarifa.id
            ? { ...x, quantity: Math.min(20, x.quantity + quantity) }
            : x,
        )
      }
      return [...current, { event, tarifa, quantity: Math.min(20, quantity) }]
    })
    setCartOpen(true)
  }

  const updateQuantity = (tarifaId: number, delta: number) =>
    setCart(current =>
      current.map(x =>
        x.tarifa.id === tarifaId
          ? { ...x, quantity: Math.max(1, Math.min(20, x.quantity + delta)) }
          : x,
      ),
    )

  const removeItem = (tarifaId: number) =>
    setCart(current => current.filter(x => x.tarifa.id !== tarifaId))

  const clearCart = () => setCart([])

  return {
    cart,
    cartOpen,
    count,
    total,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    openCart: () => setCartOpen(true),
    closeCart: () => setCartOpen(false),
  }
}
