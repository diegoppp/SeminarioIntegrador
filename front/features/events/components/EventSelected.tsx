"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Image as ImageIcon,
  MapPin,
  Minus,
  Plus,
  X,
} from "lucide-react";

import type { Evento, TarifaEntrada } from "@/features/events/types/events";
import { useEventTarifas } from "@/features/events/hooks/useEventTarifas";
import { useEventDisponibilidad } from "@/features/events/hooks/useEventDisponibilidad";
import Overlay from "@/components/ui/Overlay";
import Eyebrow from "@/components/ui/Eyebrow";
import PrimaryAction from "@/components/ui/PrimaryAction";
import { formatPrice } from "@/lib/utils";
import AddToCalendarButton from "@/features/events/components/AddToCalendarButton";
import LocationMap from "@/features/events/components/LocationMap";
import { getEventImageUrl } from "@/lib/api";
import OrganizerReviews from "@/features/reviews/components/OrganizerReviews";

interface EventSelectedProps {
  event: Evento;
  onClose: () => void;
  onBuy: (tarifa: TarifaEntrada, cantidad: number) => void;
}

export default function EventSelected({
  event,
  onClose,
  onBuy,
}: EventSelectedProps) {
  const { data: disponibilidad } = useEventDisponibilidad(event?.id);
  const { tarifas: tarifasBack, loading } = useEventTarifas(event?.id);
  const tarifas = tarifasBack.length
    ? tarifasBack
    : (event.tarifasEntrada ?? []);
  const [tarifaId, setTarifaId] = useState<number | null>(null);
  const [cantidad, setCantidad] = useState(1);

  const primeraTarifaId = tarifas[0]?.id ?? null;

  useEffect(() => {
    setTarifaId(primeraTarifaId);
    setCantidad(1);
  }, [primeraTarifaId]);

  const tarifaSeleccionada = tarifas.find((t) => t.id === tarifaId) ?? null;
  const imagen = getEventImageUrl(event.imagenArchivo);
  const cupo = tarifaSeleccionada?.disponibles ?? 0;
  const minPrice = tarifas.length
    ? Math.min(...tarifas.map((t) => Number(t.monto) || 0))
    : 0;

  return (
    <Overlay onClick={onClose}>
      <div
        className="relative max-h-[90vh] w-full max-w-190 overflow-auto rounded-[9px] bg-background"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute right-4 top-4 z-1 grid size-8.5 place-items-center rounded-full border-0 bg-[#1f1f1f] text-[#50514d]"
          onClick={onClose}
          aria-label="Cerrar"
        >
          <X size={20} />
        </button>

        {imagen ? (
          <img
            className="h-57.5 w-full object-cover"
            src={imagen}
            alt={event.nombre}
          />
        ) : (
          <div
            className="grid h-57.5 place-items-center bg-card text-muted-foreground"
            aria-hidden="true"
          >
            <ImageIcon size={40} />
          </div>
        )}

        <div className="p-7 px-8 max-[800px]:p-5.75">
          <Eyebrow>
            {event.tipoEvento?.nombre || event.tipoEventoNombre}
          </Eyebrow>

          <h2 className="mt-2 font-serif text-[42px] font-normal">
            {event.nombre}
          </h2>
          <p className="mb-5.75 mt-1 text-[#777974]">{event.descripcion}</p>

          <div className="flex gap-8.75 border-y border-border py-4.25 max-[800px]:flex-col max-[800px]:gap-3.75">
            <span className="flex flex-col gap-1.25 text-xs">
              <CalendarDays size={17} className="text-primary" />
              <b>{event.fechaHoraInicio}</b>
            </span>
            <span className="flex flex-col gap-1.25 text-xs">
              <MapPin size={17} className="text-primary" />
              <b>
                {event.ubicacionEvento?.direccion ||
                  event.ubicacionEvento?.nombre}
              </b>
              <small className="ml-6.25 text-[#888]">
                {event.ubicacionEvento?.nombre}
              </small>
            </span>
          </div>

          <AddToCalendarButton evento={event} className="mt-4" />

          {event.ubicacionEvento && (
            <LocationMap
              nombre={event.ubicacionEvento.nombre}
              direccion={event.ubicacionEvento.direccion}
              latitude={event.ubicacionEvento.latitude}
              longitude={event.ubicacionEvento.longitude}
            />
          )}

          <OrganizerReviews eventoId={event.id} />

          <div className="mt-4.75 rounded-md bg-[#1f1f1f] p-4.25">
            <div className="flex justify-between text-xs">
              <span>Entradas disponibles</span>
              <strong className="text-[#4b8c63]">
                {disponibilidad
                  ? `${disponibilidad.disponibles} disponibles`
                  : "Cargando..."}
              </strong>
            </div>
            <div className="my-3 h-1.5 overflow-hidden rounded-[5px] bg-[#d7d4cc]">
              <i
                className="block h-full rounded-[5px] bg-[#71ac7e]"
                style={{
                  width: `${disponibilidad?.porcentajeDisponible ?? 0}%`,
                }}
              />
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-end justify-between">
              <div>
                <small className="block text-[11px] text-[#888]">
                  Elegí tu entrada
                </small>
                <strong className="mt-0.75 block text-[16px]">
                  {tarifas.length
                    ? `Desde ${formatPrice(minPrice)}`
                    : "Sin tarifas configuradas"}
                </strong>
              </div>
              {loading && (
                <small className="text-[11px] text-[#888]">
                  Actualizando cupos...
                </small>
              )}
            </div>

            {tarifas.length > 0 && (
              <div className="mt-3 grid gap-2">
                {tarifas.map((tarifa) => {
                  const activa = tarifa.id === tarifaId;
                  const sinCupo = (tarifa.disponibles ?? 0) <= 0;
                  return (
                    <button
                      key={tarifa.id}
                      type="button"
                      disabled={sinCupo}
                      onClick={() => {
                        setTarifaId(tarifa.id);
                        setCantidad(1);
                      }}
                      className={`flex items-center justify-between rounded-md border px-4 py-3 text-left disabled:opacity-50 ${
                        activa
                          ? "border-primary bg-primary/10"
                          : "border-border bg-card"
                      }`}
                    >
                      <span>
                        <strong className="block text-sm">
                          {tarifa.sector?.nombre || "General"}
                        </strong>
                        <small className="text-[11px] text-[#888]">
                          {tarifa.disponibles ?? 0} lugares disponibles
                        </small>
                      </span>
                      <strong className="text-sm">
                        {formatPrice(Number(tarifa.monto) || 0)}
                      </strong>
                    </button>
                  );
                })}
              </div>
            )}

            {tarifaSeleccionada && (
              <div className="mt-4 flex items-center justify-between rounded-md border border-border px-4 py-3">
                <span className="text-sm">Cantidad</span>
                <div className="flex items-center gap-3">
                  <button
                    className="grid size-7 place-items-center rounded border border-border bg-transparent text-sm"
                    onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                    aria-label="Restar"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="min-w-5 text-center text-sm">
                    {cantidad}
                  </span>
                  <button
                    className="grid size-7 place-items-center rounded border border-border bg-transparent text-sm disabled:opacity-40"
                    onClick={() =>
                      setCantidad((c) => Math.min(Math.max(1, cupo), 20, c + 1))
                    }
                    disabled={cantidad >= Math.min(Math.max(1, cupo), 20)}
                    aria-label="Sumar"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-end justify-between max-[800px]:flex-col max-[800px]:items-stretch max-[800px]:gap-3.5">
            <div>
              <small className="block text-[11px] text-[#888]">Subtotal</small>
              <strong className="mt-0.75 block text-[16px]">
                {tarifaSeleccionada
                  ? formatPrice(
                      (Number(tarifaSeleccionada.monto) || 0) * cantidad,
                    )
                  : "---"}
              </strong>
            </div>

            <PrimaryAction
              className="flex items-center justify-center gap-2 disabled:opacity-50"
              disabled={!tarifaSeleccionada || cupo <= 0}
              onClick={() => {
                if (tarifaSeleccionada) onBuy(tarifaSeleccionada, cantidad);
              }}
            >
              Agregar al carrito <ArrowRight size={17} />
            </PrimaryAction>
          </div>
        </div>
      </div>
    </Overlay>
  );
}
