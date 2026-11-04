import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Evento } from '@/hooks/useEvent'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number) {
  return `$${price.toLocaleString('es-AR')}`
}

export function formatDay(dateStr: string) {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('es-AR', { day: '2-digit' })
  } catch {
    return '--'
  }
}

export function formatMonth(dateStr: string) {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('es-AR', { month: 'short' }).replace('.', '').toUpperCase()
  } catch {
    return '---'
  }
}

export function formatFullDate(dateStr: string) {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return dateStr
  }
}

export function getMinPrice(event: Evento) {
  const tarifas = event.tarifasEntrada || []
  if (tarifas.length > 0) {
    const prices = tarifas.map((t: any) => Number(t.monto || 0)).filter((p: number) => !Number.isNaN(p))
    if (prices.length > 0) return Math.min(...prices)
  }
  return 0
}

