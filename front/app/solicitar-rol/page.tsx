'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { BadgeCheck, Clock3, Shield, XCircle } from 'lucide-react'
import { apiErrorMessage, apiFetch } from '@/lib/api'
import { getSession } from '@/lib/auth'
import PrimaryAction from '@/components/ui/PrimaryAction'
import Header from '@/components/Header'

type EstadoSolicitud = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA'
type RolSolicitado = 'PRODUCTOR' | 'ORGANIZADOR'

interface Solicitud {
  id: string
  rolSolicitado: RolSolicitado
  estado: EstadoSolicitud
  motivo?: string | null
  comentarioAdmin?: string | null
  fechaCreacion: string
  fechaResolucion?: string | null
}

const estadoConfig: Record<EstadoSolicitud, { label: string; className: string; icon: typeof Clock3 }> = {
  PENDIENTE: { label: 'Pendiente', className: 'text-amber-400 bg-amber-400/10', icon: Clock3 },
  APROBADA: { label: 'Aprobada', className: 'text-emerald-400 bg-emerald-400/10', icon: BadgeCheck },
  RECHAZADA: { label: 'Rechazada', className: 'text-red-400 bg-red-400/10', icon: XCircle },
}

export default function SolicitarRolPage() {
  const router = useRouter()
  const [rolSolicitado, setRolSolicitado] = useState<RolSolicitado>('PRODUCTOR')
  const [motivo, setMotivo] = useState('')
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const cargarSolicitudes = async () => {
    const res = await apiFetch('/solicitudes/mias')
    if (!res.ok) throw new Error(await apiErrorMessage(res, 'No se pudieron cargar las solicitudes'))
    const data = await res.json()
    setSolicitudes(data)
  }

  useEffect(() => {
    const session = getSession()
    if (!session.isAuthenticated) {
      router.push('/login')
      return
    }
    cargarSolicitudes()
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitting(true)
    try {
      const res = await apiFetch('/solicitudes', {
        method: 'POST',
        body: JSON.stringify({ rolSolicitado, motivo: motivo.trim() || undefined }),
      })
      if (!res.ok) {
        setError(await apiErrorMessage(res, 'No se pudo enviar la solicitud'))
        return
      }
      setSuccess('Solicitud enviada correctamente.')
      setMotivo('')
      await cargarSolicitudes()
    } catch {
      setError('No se pudo conectar con el servidor.')
    } finally {
      setSubmitting(false)
    }
  }

  const pendiente = solicitudes.find((s) => s.estado === 'PENDIENTE')

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="mx-auto max-w-225 px-5 py-10">
        <div className="mb-8">
          <h1 className="font-serif text-4xl tracking-tight">Convertite en organizador</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enviá tu solicitud para organizar o producir eventos. Un administrador va a revisar tu perfil y asignarte el rol correspondiente.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <form onSubmit={handleSubmit} className="grid gap-5 rounded-lg border border-border bg-card p-8">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Rol solicitado</label>
              <select
                value={rolSolicitado}
                onChange={(e) => setRolSolicitado(e.target.value as RolSolicitado)}
                className="rounded-md border border-border bg-background px-3 py-2.5 text-sm"
              >
                <option value="PRODUCTOR">Productor</option>
                <option value="ORGANIZADOR">Organizador</option>
              </select>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-medium">Motivo (opcional)</label>
              <textarea
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                rows={4}
                maxLength={500}
                placeholder="Contanos por qué querés este rol..."
                className="rounded-md border border-border bg-background px-3 py-2.5 text-sm"
              />
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}
            {success && <p className="text-sm text-emerald-400">{success}</p>}

            <PrimaryAction type="submit" disabled={submitting || !!pendiente} className="w-full justify-center py-3 disabled:opacity-60">
              {submitting ? 'Enviando...' : pendiente ? 'Ya tenés una solicitud pendiente' : 'Enviar solicitud'}
            </PrimaryAction>
          </form>

          <div className="rounded-lg border border-border bg-card p-8">
            <h2 className="mb-4 text-lg font-semibold">Mis solicitudes</h2>
            {loading ? (
              <p className="text-sm text-muted-foreground">Cargando...</p>
            ) : solicitudes.length === 0 ? (
              <p className="text-sm text-muted-foreground">Todavía no enviaste solicitudes.</p>
            ) : (
              <div className="grid gap-3">
                {solicitudes.map((s) => {
                  const cfg = estadoConfig[s.estado]
                  const Icon = cfg.icon
                  return (
                    <div key={s.id} className="rounded-md border border-border bg-background p-4">
                      <div className="flex items-center justify-between gap-3">
                        <strong className="text-sm">{s.rolSolicitado}</strong>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${cfg.className}`}>
                          <Icon size={14} /> {cfg.label}
                        </span>
                      </div>
                      {s.motivo && <p className="mt-2 text-xs text-muted-foreground">{s.motivo}</p>}
                      {s.comentarioAdmin && (
                        <p className="mt-2 text-xs text-muted-foreground"><span className="font-medium text-foreground">Admin:</span> {s.comentarioAdmin}</p>
                      )}
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        {new Date(s.fechaCreacion).toLocaleString('es-AR')}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
