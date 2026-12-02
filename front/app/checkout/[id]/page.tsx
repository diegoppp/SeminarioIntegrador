'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { CheckCircle2, Clock3, Download, XCircle } from 'lucide-react'

import Header from '@/components/Header'
import PrimaryAction from '@/components/ui/PrimaryAction'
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

export default function CheckoutPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const ventaId = params.id
  const [venta, setVenta] = useState<VentaResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [pagando, setPagando] = useState(false)
  const [error, setError] = useState('')
  const [ahora, setAhora] = useState(Date.now())
  const [qrUrls, setQrUrls] = useState<Record<number, string>>({})
  const syncHecho = useRef(false)

  const cargar = useCallback(async () => {
    try {
      const res = await apiFetch(`/venta/${ventaId}`)
      if (!res.ok) throw new Error(await apiErrorMessage(res, 'No se pudo cargar la compra'))
      setVenta(await res.json())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión')
    } finally {
      setLoading(false)
    }
  }, [ventaId])

  useEffect(() => {
    const session = getSession()
    if (!session.isAuthenticated) {
      router.push('/login')
      return
    }
    cargar()
  }, [cargar, router])

  useEffect(() => {
    const timer = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (venta?.estado !== 'PENDIENTE_PAGO') return

    // El webhook de Mercado Pago es la fuente de verdad. Mientras la venta
    // siga pendiente consultamos el estado para reflejar la confirmación.
    const timer = setInterval(() => {
      void cargar()
    }, 5000)

    return () => clearInterval(timer)
  }, [venta?.estado, cargar])

  useEffect(() => {
    if (!venta || syncHecho.current) return

    const pago = new URLSearchParams(window.location.search).get('pago')
    const volvioDeMercadoPago = ['aprobado', 'pendiente', 'rechazado'].includes(pago ?? '')
    if (!volvioDeMercadoPago || venta.estado === 'PAGADA') return

    // Fallback por si el webhook demora o no puede alcanzar el backend local.
    // La confirmación principal sigue siendo el webhook.
    syncHecho.current = true
    void (async () => {
      try {
        const res = await apiFetch(`/pagos/mercadopago/sincronizar/${venta.id}`, {
          method: 'POST',
        })
        if (res.ok) setVenta(await res.json())
      } catch {
        // Si falla, el polling continúa mientras la venta siga pendiente.
      }
    })()
  }, [venta])

  useEffect(() => {
    if (venta?.estado !== 'PAGADA') return

    let activo = true
    const urls: Record<number, string> = {}
    const entradas = venta.detalleVenta?.flatMap(detalle => detalle.entradas ?? []) ?? []

    void Promise.all(
      entradas.map(async entrada => {
        try {
          const res = await apiFetch(`/venta/${venta.id}/entradas/${entrada.id}/qr`)
          if (!res.ok) return
          const blob = await res.blob()
          urls[entrada.id] = URL.createObjectURL(blob)
        } catch {
          // Si falla la carga del QR, se muestra sólo el código.
        }
      }),
    ).then(() => {
      if (activo) setQrUrls(urls)
    })

    return () => {
      activo = false
      Object.values(urls).forEach(url => URL.revokeObjectURL(url))
    }
  }, [venta])

  const pagarConMercadoPago = async () => {
    setError('')
    setPagando(true)
    try {
      const res = await apiFetch(`/pagos/mercadopago/iniciar/${ventaId}`, {
        method: 'POST',
      })
      if (!res.ok) {
        throw new Error(await apiErrorMessage(res, 'No se pudo iniciar el pago'))
      }

      const data = (await res.json()) as {
        urlCheckout?: string | null
        yaPagada?: boolean
      }
      if (data.yaPagada) {
        await cargar()
        return
      }
      if (!data.urlCheckout) {
        throw new Error('Mercado Pago no devolvió una URL de pago')
      }

      window.location.href = data.urlCheckout
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error de conexión')
      setPagando(false)
    }
  }

  const restante = venta?.fechaExpiracion
    ? Math.max(0, Math.ceil((new Date(venta.fechaExpiracion).getTime() - ahora) / 1000))
    : 0
  const minutos = String(Math.floor(restante / 60)).padStart(2, '0')
  const segundos = String(restante % 60).padStart(2, '0')

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="mx-auto max-w-225 px-5 py-10">
        <Eyebrow>Finalizar compra</Eyebrow>
        <h1 className="mt-2 font-serif text-4xl tracking-tight">Tu reserva</h1>

        {error && <p className="mt-4 rounded-md bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>}

        {loading ? (
          <p className="mt-6 text-sm text-muted-foreground">Cargando...</p>
        ) : !venta ? (
          <p className="mt-6 text-sm text-muted-foreground">No se encontró la compra.</p>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
            <section className="grid gap-4">
              <div className="rounded-lg border border-border bg-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs ${estadoStyles[venta.estado] ?? ''}`}>
                      {venta.estado.replace('_', ' ')}
                    </span>
                    <p className="mt-2 text-xs text-muted-foreground">{venta.numeroVenta}</p>
                  </div>
                  {venta.estado === 'PENDIENTE_PAGO' && (
                    <span className="flex items-center gap-2 text-sm text-amber-400">
                      <Clock3 size={16} /> {minutos}:{segundos}
                    </span>
                  )}
                </div>

                <div className="mt-6 grid gap-3">
                  {venta.detalleVenta?.map(detalle => (
                    <div key={detalle.id} className="rounded-md border border-border bg-background p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <strong className="text-sm">
                            {detalle.tarifaEntrada?.sector?.nombre || `Sector ${detalle.sectorId ?? ''}`}
                          </strong>
                          <p className="text-xs text-muted-foreground">
                            {detalle.cantidad} × {formatPrice(Number(detalle.precioUnitario) || 0)}
                          </p>
                        </div>
                        <strong className="text-sm">{formatPrice(Number(detalle.subtotal) || 0)}</strong>
                      </div>

                      {!!detalle.entradas?.length && (
                        <div className="mt-3 flex flex-wrap gap-3">
                          {detalle.entradas.map(entrada => (
                            <div
                              key={entrada.id}
                              className="flex flex-col items-center gap-2 rounded border border-border p-3"
                              title={entrada.estado}
                            >
                              {venta.estado === 'PAGADA' && qrUrls[entrada.id] ? (
                                <img
                                  src={qrUrls[entrada.id]}
                                  alt={`QR de la entrada ${entrada.codigoQR?.slice(0, 8) ?? entrada.id}`}
                                  className="h-28 w-28"
                                />
                              ) : null}
                              <span className="font-mono text-[10px] text-muted-foreground">
                                {entrada.codigoQR?.slice(0, 8) || `E${entrada.id}`}
                              </span>
                              {venta.estado === 'PAGADA' && qrUrls[entrada.id] ? (
                                <a
                                  href={qrUrls[entrada.id]}
                                  download={`entrada-${entrada.codigoQR?.slice(0, 8) ?? entrada.id}.png`}
                                  className="inline-flex items-center gap-1 text-xs text-primary no-underline"
                                >
                                  <Download size={13} /> Descargar QR
                                </a>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {venta.estado === 'PAGADA' && (
                <div className="flex items-center gap-3 rounded-md bg-emerald-500/10 p-5 text-sm text-emerald-400">
                  <CheckCircle2 size={20} /> ¡Pago aprobado! Tus entradas están confirmadas. Descargá tus QR o revisá tu correo.
                </div>
              )}
              {venta.estado === 'CANCELADA' && (
                <div className="flex items-center gap-3 rounded-md bg-red-500/10 p-5 text-sm text-red-400">
                  <XCircle size={20} /> La compra fue cancelada y las entradas liberadas.
                </div>
              )}
            </section>

            <aside className="h-fit rounded-lg border border-border bg-card p-6">
              <h2 className="text-sm font-semibold">Resumen</h2>
              <p className="mt-2 text-xs text-muted-foreground">
                {formatFullDate(venta.fechaVenta)}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-[15px]">
                <span>Total</span>
                <strong className="text-xl">{formatPrice(Number(venta.total) || 0)}</strong>
              </div>

              {venta.estado === 'PENDIENTE_PAGO' && (
                <>
                  <PrimaryAction className="mt-5 w-full" onClick={pagarConMercadoPago} disabled={pagando}>
                    {pagando ? 'Conectando...' : 'Pagar con Mercado Pago'}
                  </PrimaryAction>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Vas a ser redirigido a Mercado Pago. Podés pagar con el saldo de tu cuenta.
                    La confirmación es automática.
                  </p>
                </>
              )}
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}
