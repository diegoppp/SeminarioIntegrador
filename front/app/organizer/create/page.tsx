"use client";

import CreateEventForm from "@/features/events/components/CreateEventForm";
import CreateEventTicketSetup from "@/features/events/components/CreateEventTicketSetup";
import EventPreview from "@/features/events/components/EventPreview";
import PageLayout from "@/components/ui/PageLayout";
import { useCreateEventForm } from "@/features/events/hooks/useCreateEventForm";

export default function CrearEventoPage() {
  const createEvent = useCreateEventForm();

  return (
    <PageLayout width="wide">
      <div className="mb-8">
        <h1 className="font-serif text-4xl tracking-tight">
          Crear nuevo evento
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Completá los datos para publicar tu evento en la plataforma.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <CreateEventForm
            form={createEvent.form}
            imagenArchivo={createEvent.imagenArchivo}
            ubicacion={createEvent.ubicacion}
            busy={createEvent.busy}
            errorLocal={createEvent.errorLocal}
            success={createEvent.success}
            onChange={createEvent.handleChange}
            onLocationChange={createEvent.handleLocationChange}
            onImageChange={createEvent.setImagenArchivo}
            onSubmit={createEvent.handleSubmit}
          />

          {createEvent.eventoCreadoId && (
            <CreateEventTicketSetup
              sectores={createEvent.sectores}
              sectorForm={createEvent.sectorForm}
              sectorId={createEvent.sectorId}
              monto={createEvent.monto}
              error={createEvent.errorLocal}
              mensaje={createEvent.mensaje}
              onSectorFormChange={createEvent.setSectorForm}
              onSectorChange={createEvent.setSectorId}
              onMontoChange={createEvent.setMonto}
              onCreateSector={createEvent.crearSector}
              onCreateTarifa={createEvent.crearTarifa}
            />
          )}
        </div>

        <EventPreview
          form={createEvent.form}
          ubicacion={createEvent.ubicacion}
          imagenArchivo={createEvent.imagenArchivo}
        />
      </div>
    </PageLayout>
  );
}
