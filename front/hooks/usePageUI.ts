import { useState } from 'react'
import type { Event } from '@/components/EventCard'

export function usePageUI() {
  const [selected, setSelected] = useState<Event | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  return { selected, setSelected, menuOpen, setMenuOpen }
}