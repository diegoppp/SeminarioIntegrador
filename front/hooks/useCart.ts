import { useMemo, useState } from 'react'
import type { Event } from '@/components/EventCard'

export interface CartItem {
  event: Event & {
    tarifasEntrada?: Array<{ monto: number | string }>
  }
  quantity: number
}

function getMinPrice(event: any) {
  const tarifas = event.tarifasEntrada || event.tarifas || []
  if (tarifas.length > 0) {
    const prices = tarifas.map((t: any) => Number(t.monto || 0)).filter((p: number) => !Number.isNaN(p))
    if (prices.length > 0) return Math.min(...prices)
  }
  return Number(event.price || event.precio || 0)
}

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)

  const count = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart])
  const total = useMemo(() => cart.reduce((sum, item) => sum + getMinPrice(item.event) * item.quantity, 0), [cart])

  const addToCart = (event: Event, quantity = 1) => {
    setCart(current => {
      const found = current.find(x => x.event.id === event.id)
      return found
        ? current.map(x => (x.event.id === event.id ? { ...x, quantity: x.quantity + quantity } : x))
        : [...current, { event, quantity }]
    })
    setCartOpen(true)
  }

  const updateQuantity = (id: number, delta: number) =>
    setCart(current => current.map(x => (x.event.id === id ? { ...x, quantity: Math.max(1, x.quantity + delta) } : x)))

  return { cart, cartOpen, count, total, addToCart, updateQuantity, openCart: () => setCartOpen(true), closeCart: () => setCartOpen(false) }
}