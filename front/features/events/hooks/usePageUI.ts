import { useState } from 'react'
import type { Event } from '@/features/events/types/events'

export function usePageUI() {
  const [selected, setSelected] = useState<Event | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  return { selected, setSelected, menuOpen, setMenuOpen }
}