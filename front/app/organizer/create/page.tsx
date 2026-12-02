'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Calendar, Image as ImageIcon, MapPin, Tag, Wallet } from 'lucide-react'
import { useEvent } from '@/hooks/useEvent'
import { apiErrorMessage, apiFetch } from '@/lib/api'
import Header from '@/components/Header'

interface SectorOption {
  id: number
  nombre: string
  capacidad: number
}

export default function CrearEventoPage() {
  const { createEvent, error, loading } = useEvent()
  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    fechaHoraInicio: '',
    fechaHoraFin: '',
    tipoEventoNombre: 'Concierto',
    estadoEvento: 'ACTIVO',
    idUbicacion: 1,
    imagenUrl: '',
  })
  const [success, setSuccess] = useState(false)
  const [eventoCreadoId, setEventoCreadoId] = useState<number | null>(null)
  const [sectores, setSectores] = useState<SectorOption[]>([])
  const [sectorForm, setSectorForm] = useState({ nombre: '', capacidad: '' })
  const [sectorId, setSectorId] = useState<number | null>(null)
  const [monto, setMonto] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [errorLocal, setErrorLocal] = useState('')

  const cargarSectores = async () => {
    try {
      const res = await apiFetch('/sectores')
      if (res.ok) setSectores(await res.json())
    } catch {
      // Sin sesión no se cargan los sectores; el formulario sigue disponible.
    }
  }

  useEffect(() => {
    cargarSectores()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm(prev => ({
      ...prev,
      [name]: name === 'idUbicacion' ? Number(value) : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSuccess(false)
    setMensaje('')
    setErrorLocal('')
    const result = await createEvent({
      nombre: form.nombre,
      descripcion: form.descripcion,
      fechaHoraInicio: form.fechaHoraInicio,
      fechaHoraFin: form.fechaHoraFin,
      tipoEventoNombre: form.tipoEventoNombre,
      estadoEvento: form.estadoEvento,
      idUbicacion: form.idUbicacion,
      imagenUrl: form.imagenUrl || undefined,
    })
    if (result) {
      setSuccess(true)
      setEventoCreadoId(result.id)
      setForm(prev => ({ ...prev, nombre: '', descripcion: '', imagenUrl: '' }))
    }
  }

  const crearSector = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorLocal('')
    setMensaje('')
    try {
      const res = await apiFetch('/sectores', {
        method: 'POST',
        body: JSON.stringify({
          nombre: sectorForm.nombre,
          capacidad: Number(sectorForm.capacidad),
        }),
      })
      if (!res.ok) {
        setErrorLocal(await apiErrorMessage(res, 'No se pudo crear el sector'))
        return
      }
      const sector: SectorOption = await res.json()
      setSectores(prev => [...prev, sector])
      setSectorId(sector.id)
      setSectorForm({ nombre: '', capacidad: '' })
      setMensaje(`Sector "${sector.nombre}" creado.`)
    } catch {
      setErrorLocal('No se pudo conectar con el servidor.')
    }
  }

  const crearTarifa = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorLocal('')
    setMensaje('')
    if (!eventoCreadoId || !sectorId) {
      setErrorLocal('Necesitás un evento y un sector para crear la tarifa.')
      return
    }
    try {
      const res = await apiFetch('/tarifas-entrada', {
        method: 'POST',
        body: JSON.stringify({
          eventoId: eventoCreadoId,
          sectorId,
          monto: Number(monto),
        }),
      })
      if (!res.ok) {
        setErrorLocal(await apiErrorMessage(res, 'No se pudo crear la tarifa'))
        return
      }
      setMonto('')
      setMensaje('Tarifa creada. Ya podés ver el evento en el catálogo con disponibilidad real.')
    } catch {
      setErrorLocal('No se pudo conectar con el servidor.')
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <Header />

      <div className="mx-auto max-w-225 px-5 py-10">
        <div className="mb-8">
          <h1 className="font-serif text-4xl tracking-tight">Crear nuevo evento</h1>
          <p className="mt-2 text-sm text-muted-foreground">Completá los datos para publicar tu evento en la plataforma.</p>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Wallet size={16} /> Los cobros usan la cuenta única de Mercado Pago de la demo.
          </span>
          <Link href="/organizer/mercadopago" className="font-bold text-primary no-underline">
            Ver estado de cobros
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-6 rounded-lg border border-border bg-card p-8">
          <div className="grid gap-2">
            <label className="flex items-center gap-2 text-sm"><Tag size={16} />Nombre del evento</label>
            <input name="nombre" value={form.nombre} onChange={handleChange} required className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
          </div>

          <div className="grid gap-2">
            <label className="text-sm">Descripción</label>
            <textarea name="descripcion" value={form.descripcion} onChange={handleChange} required rows={4} className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <label className="flex items-center gap-2 text-sm"><Calendar size={16} />Fecha y hora de inicio</label>
              <input type="datetime-local" name="fechaHoraInicio" value={form.fechaHoraInicio} onChange={handleChange} required className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </div>
            <div className="grid gap-2">
              <label className="flex items-center gap-2 text-sm"><Calendar size={16} />Fecha y hora de fin</label>
              <input type="datetime-local" name="fechaHoraFin" value={form.fechaHoraFin} onChange={handleChange} required className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm">Tipo de evento</label>
              <select name="tipoEventoNombre" value={form.tipoEventoNombre} onChange={handleChange} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
                <option value="Concierto">Concierto</option>
                <option value="Teatro">Teatro</option>
                <option value="Deportivo">Deportivo</option>
                <option value="Festival">Festival</option>
                <option value="Otros">Otros</option>
              </select>
            </div>
            <div className="grid gap-2">
              <label className="text-sm">Estado</label>
              <select name="estadoEvento" value={form.estadoEvento} onChange={handleChange} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
                <option value="ACTIVO">ACTIVO</option>
                <option value="INACTIVO">INACTIVO</option>
              </select>
            </div>
          </div>

          <div className="grid gap-2">
            <label className="flex items-center gap-2 text-sm"><MapPin size={16} />ID de ubicación</label>
            <input type="number" name="idUbicacion" value={form.idUbicacion} onChange={handleChange} required className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
          </div>

          <div className="grid gap-2">
            <label className="flex items-center gap-2 text-sm"><ImageIcon size={16} />URL de imagen (opcional)</label>
            <input name="imagenUrl" value={form.imagenUrl} onChange={handleChange} placeholder="https://..." className="rounded-md border border-border bg-background px-3 py-2 text-sm" />
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}
          {success && <p className="text-sm text-emerald-400">Evento creado correctamente. Ahora configurá sector y tarifa.</p>}

          <button type="submit" disabled={loading} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {loading ? 'Creando...' : 'Crear evento'}
          </button>
        </form>

        {eventoCreadoId && (
          <section className="mt-6 grid gap-6 rounded-lg border border-border bg-card p-8 md:grid-cols-2">
            <form onSubmit={crearSector} className="grid gap-3">
              <h2 className="text-sm font-semibold">1. Crear sector</h2>
              <input
                value={sectorForm.nombre}
                onChange={e => setSectorForm(prev => ({ ...prev, nombre: e.target.value }))}
                placeholder="Ej. Platea"
                required
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={1}
                value={sectorForm.capacidad}
                onChange={e => setSectorForm(prev => ({ ...prev, capacidad: e.target.value }))}
                placeholder="Capacidad"
                required
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
              <button type="submit" className="rounded-md border border-border bg-transparent px-4 py-2 text-sm">
                Guardar sector
              </button>
            </form>

            <form onSubmit={crearTarifa} className="grid gap-3">
              <h2 className="text-sm font-semibold">2. Crear tarifa</h2>
              <select
                value={sectorId ?? ''}
                onChange={e => setSectorId(Number(e.target.value))}
                required
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="" disabled>Seleccioná un sector</option>
                {sectores.map(sector => (
                  <option key={sector.id} value={sector.id}>{sector.nombre} ({sector.capacidad})</option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                step="0.01"
                value={monto}
                onChange={e => setMonto(e.target.value)}
                placeholder="Precio de la entrada"
                required
                className="rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
              <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white">
                Guardar tarifa
              </button>
            </form>

            {errorLocal && <p className="text-sm text-red-400 md:col-span-2">{errorLocal}</p>}
            {mensaje && <p className="text-sm text-emerald-400 md:col-span-2">{mensaje}</p>}
          </section>
        )}
      </div>
    </main>
  )
}
