"use client";

import { MapPin } from "lucide-react";
import OpenStreetMapPlaceSearch from "@/features/events/components/OpenStreetMapPlaceSearch";
import type { PlaceSelection } from "@/features/events/components/OpenStreetMapPlaceSearch";
import InputField from "@/components/ui/InputField";
import LocationMap from "@/features/events/components/LocationMap";
import type { EventLocationDraft } from "@/features/events/types/events";

interface EventLocationFieldsProps {
  value: EventLocationDraft;
  onChange: (value: EventLocationDraft) => void;
}

export default function EventLocationFields({
  value,
  onChange,
}: EventLocationFieldsProps) {
  const handleManualChange = (field: "nombre" | "direccion", text: string) => {
    onChange({
      ...value,
      [field]: text,
      ...(field === "direccion" ? { latitude: null, longitude: null } : {}),
    });
  };

  const handlePlaceSelect = (selection: PlaceSelection) => {
    onChange(selection);
  };

  return (
    <section className="grid gap-4 rounded-md border border-border p-4">
      <h2 className="flex items-center gap-2 text-sm font-medium">
        <MapPin size={16} />
        Ubicación
      </h2>
      <OpenStreetMapPlaceSearch onSelect={handlePlaceSelect} />
      <InputField
        label="Nombre del lugar"
        value={value.nombre}
        onChange={(event) => handleManualChange("nombre", event.target.value)}
        required
        placeholder="Ej. Teatro Colón"
      />
      <InputField
        label="Dirección"
        value={value.direccion}
        onChange={(event) =>
          handleManualChange("direccion", event.target.value)
        }
        required
        placeholder="Calle, ciudad, provincia"
      />
      {value.latitude !== null && value.longitude !== null && (
        <>
          <p className="text-xs text-muted-foreground">
            Ubicación encontrada en OpenStreetMap.
          </p>
          <LocationMap
            nombre={value.nombre}
            direccion={value.direccion}
            latitude={value.latitude}
            longitude={value.longitude}
          />
        </>
      )}
    </section>
  );
}
