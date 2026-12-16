'use client'

import { useCallback, useEffect, useState } from 'react'
import { apiErrorMessage, apiFetch } from '@/lib/api'
import type { TarifaEntrada } from '@/features/events/types/events'

export function useEventTarifas(eventoId: number | undefined) {
  const [tarifas, setTarifas] = useState<TarifaEntrada[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    if (!eventoId) return
    setLoading(true)
    setError(null)
    try {
      const res = await apiFetch(`/eventos/${eventoId}/tarifas`)
      if (!res.ok) throw new Error(await apiErrorMessage(res, 'No se pudieron cargar las tarifas'))
      setTarifas(await res.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión')
    } finally {
      setLoading(false)
    }
  }, [eventoId])

  useEffect(() => {
    cargar()
  }, [cargar])

  return { tarifas, loading, error, refetch: cargar }
}
