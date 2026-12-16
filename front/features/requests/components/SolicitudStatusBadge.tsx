import { BadgeCheck, Clock3, XCircle } from 'lucide-react'

import type { EstadoSolicitud } from '@/features/requests/types/solicitudes'

export type { EstadoSolicitud } from '@/features/requests/types/solicitudes'

interface SolicitudStatusBadgeProps {
  estado: EstadoSolicitud
  showIcon?: boolean
  label?: string
}

const estadoConfig: Record<
  EstadoSolicitud,
  { label: string; className: string; icon: typeof Clock3 }
> = {
  PENDIENTE: {
    label: 'Pendiente',
    className: 'text-amber-400 bg-amber-400/10',
    icon: Clock3,
  },
  APROBADA: {
    label: 'Aprobada',
    className: 'text-emerald-400 bg-emerald-400/10',
    icon: BadgeCheck,
  },
  RECHAZADA: {
    label: 'Rechazada',
    className: 'text-red-400 bg-red-400/10',
    icon: XCircle,
  },
}

export default function SolicitudStatusBadge({
  estado,
  showIcon = false,
  label,
}: SolicitudStatusBadgeProps) {
  const config = estadoConfig[estado]
  const Icon = config.icon

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${config.className}`}
    >
      {showIcon && <Icon size={14} />}
      {label ?? config.label}
    </span>
  )
}
