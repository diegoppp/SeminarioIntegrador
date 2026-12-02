'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Ticket } from 'lucide-react'

import Header from '@/components/Header'
import Eyebrow from '@/components/ui/Eyebrow'
import { apiErrorMessage, apiFetch } from '@/lib/api'
import { getSession } from '@/lib/auth'
import { formatFullDate, formatPrice } from '@/lib/utils'
import type { VentaResponse } from '@/lib/checkout'

const estadoStyles: Record<string, string> = {
  PENDIENTE_PAGO: 'text-amber-400 bg-amber-400/10',
  PAGADA: 'text-emerald-400 bg-emerald-400/10',
  CANCELADA: 'text-red-400 bg-red-400/10',
}

export default function MisEntradasPage() {
  const router = useRouter()
  const [ventas, setVentas] = useState<VentaResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const session = getSession()
    if (!session.isAuthenticated) {
      router.push('/login')
      return
    }

    apiFetch('/venta/mias')
      .then(async res => {
        if (!res.ok) throw new Error(await apiErrorMessage(res, 'No se pudieron cargar tus compras'))
        setVentas(await res.json())
      })
      .catch(err => setError(err instanceof Error ? err.message : 'Error de conexión'))
      .finally(() => setLoading(false))
  }, [router])

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="mx-auto max-w-300 px-5 py-10">
        <Eyebrow>Mis compras</Eyebrow>
        <h1 className="mt-2 font-serif text-4xl tracking-tight">Mis entradas</h1>

        {error && <p className="mt-5 text-sm text-red-400">{error}</p>}

        {loading ? (
          <p className="mt-6 text-sm text-muted-foreground">Cargando...</p>
        ) : ventas.length === 0 ? (
          <div className="mt-8 rounded-lg border border-border bg-card p-10 text-center">
            <Ticket size={28} className="mx-auto text-primary" />
            <p className="mt-3 text-sm text-muted-foreground">Todavía no compraste entradas.</p>
            <Link href="/#eventos" className="mt-4 inline-flex items-center gap-2 text-sm text-primary">
              Descubrir eventos <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-4">
            {ventas.map(venta => (
              <Link
                key={venta.id}
                href={`/checkout/${venta.id}`}
                className="rounded-lg border border-border bg-card p-5 no-underline"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs ${estadoStyles[venta.estado] ?? ''}`}>
                      {venta.estado.replace('_', ' ')}
                    </span>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {venta.numeroVenta} · {formatFullDate(venta.fechaVenta)}
                    </p>
                  </div>
                  <strong className="text-lg">{formatPrice(Number(venta.total) || 0)}</strong>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {venta.detalleVenta?.map(detalle => (
                    <span key={detalle.id} className="rounded border border-border px-2.5 py-1 text-xs text-muted-foreground">
                      {detalle.tarifaEntrada?.sector?.nombre || 'General'} × {detalle.cantidad}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
