'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, X } from 'lucide-react'
import { apiErrorMessage, apiFetch } from '@/lib/api'
import { getSession } from '@/lib/auth'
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
  usuario?: {
    id: string
    nombre: string
    apellido: string
    email: string
    rol: string
  }
}

const estadoBadge: Record<EstadoSolicitud, string> = {
  PENDIENTE: 'text-amber-400 bg-amber-400/10',
  APROBADA: 'text-emerald-400 bg-emerald-400/10',
  RECHAZADA: 'text-red-400 bg-red-400/10',
}

export default function AdminSolicitudesPage() {
  const router = useRouter()
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionId, setActionId] = useState<string | null>(null)

  const cargar = async () => {
    const res = await apiFetch('/solicitudes')
    if (!res.ok) throw new Error(await apiErrorMessage(res, 'No se pudieron cargar las solicitudes'))
    setSolicitudes(await res.json())
  }

  useEffect(() => {
    const session = getSession()
    if (!session.isAuthenticated) {
      router.push('/login')
      return
    }
    if (!session.isAdmin) {
      router.push('/')
      return
    }
    cargar()
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [router])

  const resolver = async (id: string, estado: 'APROBADA' | 'RECHAZADA') => {
    setActionId(id)
    setError('')
    try {
      const res = await apiFetch(`/solicitudes/${id}/resolver`, {
        method: 'PATCH',
        body: JSON.stringify({ estado }),
      })
      if (!res.ok) {
        setError(await apiErrorMessage(res, 'No se pudo resolver la solicitud'))
        return
      }
      await cargar()
    } catch {
      setError('No se pudo conectar con el servidor.')
    } finally {
      setActionId(null)
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="mx-auto max-w-300 px-5 py-10">
        <div className="mb-8">
          <h1 className="font-serif text-4xl tracking-tight">Solicitudes de rol</h1>
          <p className="mt-2 text-sm text-muted-foreground">Revisá y aprobá o rechazá las solicitudes de usuarios.</p>
        </div>

        {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-180 text-left text-sm">
              <thead className="border-b border-border bg-background text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">Usuario</th>
                  <th className="px-4 py-3 font-medium">Rol actual</th>
                  <th className="px-4 py-3 font-medium">Solicita</th>
                  <th className="px-4 py-3 font-medium">Motivo</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td className="px-4 py-6 text-muted-foreground" colSpan={7}>Cargando...</td></tr>
                ) : solicitudes.length === 0 ? (
                  <tr><td className="px-4 py-6 text-muted-foreground" colSpan={7}>No hay solicitudes.</td></tr>
                ) : (
                  solicitudes.map((s) => (
                    <tr key={s.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3">
                        <div className="font-medium">{s.usuario?.nombre} {s.usuario?.apellido}</div>
                        <div className="text-xs text-muted-foreground">{s.usuario?.email}</div>
                      </td>
                      <td className="px-4 py-3">{s.usuario?.rol}</td>
                      <td className="px-4 py-3 font-medium">{s.rolSolicitado}</td>
                      <td className="max-w-60 px-4 py-3 text-muted-foreground">{s.motivo || '-'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs ${estadoBadge[s.estado]}`}>{s.estado}</span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{new Date(s.fechaCreacion).toLocaleDateString('es-AR')}</td>
                      <td className="px-4 py-3">
                        {s.estado === 'PENDIENTE' ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => resolver(s.id, 'APROBADA')}
                              disabled={actionId === s.id}
                              className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-400 hover:bg-emerald-500/25 disabled:opacity-50"
                            >
                              <Check size={14} /> Aprobar
                            </button>
                            <button
                              onClick={() => resolver(s.id, 'RECHAZADA')}
                              disabled={actionId === s.id}
                              className="inline-flex items-center gap-1 rounded-md bg-red-500/15 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/25 disabled:opacity-50"
                            >
                              <X size={14} /> Rechazar
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">{s.comentarioAdmin || '-'}</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  )
}
