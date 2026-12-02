'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AlertCircle, CheckCircle2, Wallet } from 'lucide-react'

import Header from '@/components/Header'
import Eyebrow from '@/components/ui/Eyebrow'
import { apiErrorMessage, apiFetch } from '@/lib/api'
import { getSession } from '@/lib/auth'

interface EstadoMercadoPago {
  configurado: boolean
  cuentaUnica: boolean
  moneda: string
}

export default function MercadoPagoPage() {
  const router = useRouter()
  const [estado, setEstado] = useState<EstadoMercadoPago | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const cargar = useCallback(async () => {
    try {
      const res = await apiFetch('/mercadopago/estado')
      if (!res.ok) throw new Error(await apiErrorMessage(res, 'No se pudo consultar Mercado Pago'))
      setEstado(await res.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión')
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    const session = getSession()
    if (!session.isAuthenticated) {
      router.push('/login')
      return
    }

    void cargar()
  }, [cargar, router])

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="mx-auto max-w-225 px-5 py-10">
        <Eyebrow>Organizador</Eyebrow>
        <h1 className="mt-2 font-serif text-4xl tracking-tight">Cobros con Mercado Pago</h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Esta demo usa una única cuenta de Mercado Pago configurada por el equipo.
          No tenés que conectar tu cuenta: todas las ventas se acreditan en esa cuenta.
        </p>

        {error && (
          <p className="mt-5 flex items-start gap-2 rounded-md bg-red-500/10 px-4 py-3 text-sm text-red-400">
            <AlertCircle size={18} className="mt-0.5 shrink-0" /> {error}
          </p>
        )}

        <div className="mt-8 rounded-lg border border-border bg-card p-6">
          {cargando ? (
            <p className="text-sm text-muted-foreground">Consultando configuración...</p>
          ) : (
            <div className="grid gap-5">
              <div className="flex items-start gap-4">
                <span
                  className={`grid size-11 place-items-center rounded-full ${
                    estado?.configurado
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-amber-500/10 text-amber-400'
                  }`}
                >
                  {estado?.configurado ? <CheckCircle2 size={22} /> : <Wallet size={22} />}
                </span>
                <div>
                  <h2 className="text-lg font-semibold">
                    {estado?.configurado
                      ? 'Mercado Pago configurado'
                      : 'Mercado Pago pendiente de configuración'}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {estado?.configurado
                      ? `La cuenta única de la demo está lista para cobrar en ${estado.moneda}.`
                      : 'El backend todavía no tiene configurado MP_ACCESS_TOKEN.'}
                  </p>
                </div>
              </div>

              <div className="rounded-md border border-border bg-background p-4 text-sm text-muted-foreground">
                Los pagos se realizan con el saldo de la cuenta de Mercado Pago del
                comprador y se acreditan en la cuenta única de la demo. No se aceptan
                efectivo ni tarjetas, y no hay pagos simulados.
              </div>

              <div>
                <Link
                  href="/organizer/create"
                  className="inline-block rounded-md border border-border px-5 py-3 text-[13px] font-bold text-foreground no-underline"
                >
                  Crear un evento
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
