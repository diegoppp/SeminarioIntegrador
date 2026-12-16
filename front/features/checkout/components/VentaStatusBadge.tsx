import type { EstadoVenta } from '@/features/checkout/types/checkout'
import { cn } from '@/lib/utils'

interface VentaStatusBadgeProps {
  estado: EstadoVenta
  className?: string
}

const estadoClasses: Record<EstadoVenta, string> = {
  PENDIENTE_PAGO: 'text-amber-400 bg-amber-400/10',
  PAGADA: 'text-emerald-400 bg-emerald-400/10',
  CANCELADA: 'text-red-400 bg-red-400/10',
}

export default function VentaStatusBadge({
  estado,
  className = '',
}: VentaStatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-1 text-xs',
        estadoClasses[estado],
        className,
      )}
    >
      {estado.replace('_', ' ')}
    </span>
  )
}
