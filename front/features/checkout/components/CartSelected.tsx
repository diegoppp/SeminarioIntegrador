'use client'

import { ArrowRight, Check, Minus, Plus, ShoppingBag, X } from 'lucide-react'

import type { CartItem } from '@/features/checkout/hooks/useCart'
import Overlay from '@/components/ui/Overlay'
import Eyebrow from '@/components/ui/Eyebrow'
import PrimaryAction from '@/components/ui/PrimaryAction'
import { formatPrice } from '@/lib/utils'

interface CartDrawerProps {
  cart: CartItem[]
  count: number
  total: number
  onClose: () => void
  onUpdateQuantity: (tarifaId: number, amount: number) => void
  onRemoveItem: (tarifaId: number) => void
  onCheckout: () => void
}

export default function CartSelected({
  cart,
  count,
  total,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  return (
    <Overlay className="items-stretch justify-end p-0" onClick={onClose}>
      <aside
        className="h-full w-[min(470px,100%)] overflow-auto bg-background px-7.25 py-7.75 shadow-[-10px_0_30px_#2222]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <Eyebrow>Tu selección</Eyebrow>
            <h2 className="mb-6.25 mt-1.25 font-serif text-[39px] font-normal">
              Carrito{' '}
              <span className="font-sans text-sm text-[#898b87]">({count})</span>
            </h2>
          </div>

          <button
            className="grid size-8.5 place-items-center rounded-full border-0 bg-[#1f1f1f] text-[#50514d]"
            onClick={onClose}
            aria-label="Cerrar carrito"
          >
            <X size={20} />
          </button>
        </div>

        {cart.length ? (
          <>
            <div className="mt-2">
              {cart.map(item => {
                const fecha = item.event.fechaHoraInicio || ''
                const date = fecha ? new Date(fecha) : null
                const dia = date ? date.toLocaleDateString('es-AR', { day: '2-digit' }) : '--'
                const mes = date
                  ? date.toLocaleDateString('es-AR', { month: 'short' }).replace('.', '').toUpperCase()
                  : '---'
                const precio = Number(item.tarifa.monto) || 0

                return (
                  <div className="flex items-start gap-3 border-b border-border py-4.25" key={item.tarifa.id}>
                    <div className="grid h-11.25 w-10.75 shrink-0 place-items-center rounded bg-[#3a2504]">
                      <b className="text-[17px]">{dia}</b>
                      <small className="text-[9px] font-bold text-primary">{mes}</small>
                    </div>

                    <div className="flex-1">
                      <strong className="block text-[13px]">{item.event.nombre}</strong>
                      <small className="mt-0.75 block text-[11px] text-[#858781]">
                        {item.tarifa.sector?.nombre || 'General'} ·{' '}
                        {item.event.ubicacionEvento?.nombre || ''}
                      </small>

                      <div className="mt-2.5 flex items-center gap-2.75">
                        <button
                          className="grid size-5.75 place-items-center rounded-[3px] border border-border bg-transparent"
                          onClick={() => onUpdateQuantity(item.tarifa.id, -1)}
                          aria-label="Restar"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="text-xs">{item.quantity}</span>
                        <button
                          className="grid size-5.75 place-items-center rounded-[3px] border border-border bg-transparent"
                          onClick={() => onUpdateQuantity(item.tarifa.id, 1)}
                          aria-label="Sumar"
                        >
                          <Plus size={13} />
                        </button>
                        <button
                          className="ml-2 border-0 bg-transparent text-[11px] text-[#898b87] underline"
                          onClick={() => onRemoveItem(item.tarifa.id)}
                        >
                          Quitar
                        </button>
                      </div>
                    </div>

                    <strong className="text-[13px]">{formatPrice(precio * item.quantity)}</strong>
                  </div>
                )
              })}
            </div>

            <div className="mt-5 border-t border-border pt-5">
              <div className="my-2.5 flex justify-between text-xs text-[#777974]">
                <span>Subtotal</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              <div className="mt-4 flex justify-between border-t border-border pt-3.75 text-[15px]">
                <span>Total</span>
                <strong className="text-[22px]">{formatPrice(total)}</strong>
              </div>

              <PrimaryAction className="mt-2.5 w-full" onClick={onCheckout}>
                Continuar al pago <ArrowRight size={17} />
              </PrimaryAction>

              <small className="mt-3 flex items-center justify-center gap-1.25 text-[11px] text-[#82847f]">
                <Check size={13} />
                Las entradas se reservan por 30 minutos al confirmar
              </small>
            </div>
          </>
        ) : (
          <div className="px-5 py-17.5 text-center text-[#82847f]">
            <ShoppingBag size={28} className="mx-auto text-primary" />
            <h3 className="mb-1.25 mt-3.75 text-foreground">Tu carrito está vacío</h3>
            <p className="mb-5.5 text-[13px]">
              Elegí un evento y empezá a armar tu próxima experiencia.
            </p>
            <button
              className="flex items-center gap-2.25 rounded-[5px] border border-[#c7c6c0] bg-transparent px-3.75 py-2.75 text-[13px] text-[#a3a3a3]"
              onClick={onClose}
            >
              Descubrir eventos
            </button>
          </div>
        )}
      </aside>
    </Overlay>
  )
}
