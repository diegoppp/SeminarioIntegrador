'use client'

import { useEffect, useState } from 'react'

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

interface Disponibilidad {
  eventoId: number
  total: number
  disponibles: number
  reservadas: number
  vendidas: number
  porcentajeDisponible: number
}

export function useEventDisponibilidad(eventoId: number | undefined) {
  const [data, setData] = useState<Disponibilidad | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!eventoId) return

    setLoading(true)
    setError(null)
    fetch(`${API}/eventos/${eventoId}/disponibilidad`)
      .then((res) => {
        if (!res.ok) throw new Error('Error al obtener disponibilidad')
        return res.json()
      })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [eventoId])

  return { data, loading, error }
}
