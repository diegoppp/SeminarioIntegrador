import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import type {
  CreateEventDraft,
  EventLocationDraft,
  SectorDraft,
  SectorOption,
} from "@/features/events/types/events";

const initialForm: CreateEventDraft = {
  nombre: "",
  descripcion: "",
  fechaInicio: "",
  horaInicio: "",
  fechaFin: "",
  horaFin: "",
  tipoEventoNombre: "Concierto",
  estadoEvento: "ACTIVO",
};

const initialLocation: EventLocationDraft = {
  nombre: "",
  direccion: "",
  latitude: null,
  longitude: null,
};

export function useCreateEventForm() {
  const [form, setForm] = useState(initialForm);
  const [imagenArchivo, setImagenArchivo] = useState<File | null>(null);
  const [ubicacion, setUbicacion] = useState(initialLocation);
  const [ubicacionId, setUbicacionId] = useState<number | null>(null);
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [eventoCreadoId, setEventoCreadoId] = useState<number | null>(null);
  const [sectores, setSectores] = useState<SectorOption[]>([]);
  const [sectorForm, setSectorForm] = useState<SectorDraft>({
    nombre: "",
    capacidad: "",
  });
  const [sectorId, setSectorId] = useState<number | null>(null);
  const [monto, setMonto] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [errorLocal, setErrorLocal] = useState("");

  useEffect(() => {
    const cargarSectores = async () => {
      try {
        const res = await apiFetch("/sectores");
        if (res.ok) setSectores(await res.json());
      } catch {
        // El formulario sigue disponible aunque no se puedan cargar sectores.
      }
    };

    void cargarSectores();
  }, []);

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleLocationChange = (value: EventLocationDraft) => {
    setUbicacion(value);
    setUbicacionId(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorLocal("");

    const camposFaltantes: string[] = [];
    if (!form.nombre.trim()) camposFaltantes.push("nombre del evento");
    if (!form.descripcion.trim()) camposFaltantes.push("descripción");
    if (!form.fechaInicio) camposFaltantes.push("fecha de inicio");
    if (!form.horaInicio) camposFaltantes.push("hora de inicio");
    if (!form.fechaFin) camposFaltantes.push("fecha de fin");
    if (!form.horaFin) camposFaltantes.push("hora de fin");
    if (!ubicacion.nombre.trim()) camposFaltantes.push("nombre del lugar");
    if (!ubicacion.direccion.trim()) camposFaltantes.push("dirección");

    if (camposFaltantes.length) {
      setErrorLocal(`Completá estos datos: ${camposFaltantes.join(", ")}.`);
      return;
    }

    const fechaHoraInicio = `${form.fechaInicio}T${form.horaInicio}`;
    const fechaHoraFin = `${form.fechaFin}T${form.horaFin}`;
    if (fechaHoraFin <= fechaHoraInicio) {
      setErrorLocal(
        "La fecha y hora de finalización debe ser posterior al inicio.",
      );
      return;
    }

    setSubmitting(true);
    setSuccess("");
    setMensaje("");
    setErrorLocal("");

    try {
      let idUbicacion = ubicacionId;
      if (!idUbicacion) {
        const res = await apiFetch("/ubicacion-evento", {
          method: "POST",
          body: JSON.stringify({
            nombre: ubicacion.nombre.trim(),
            direccion: ubicacion.direccion.trim(),
            latitude: ubicacion.latitude,
            longitude: ubicacion.longitude,
          }),
        });
        if (!res.ok) {
          setErrorLocal(
            await apiErrorMessage(res, "No se pudo guardar la ubicación"),
          );
          return;
        }

        const nuevaUbicacion: { idUbicacion: number } = await res.json();
        idUbicacion = nuevaUbicacion.idUbicacion;
        setUbicacionId(idUbicacion);
      }

      const eventResponse = await apiFetch("/eventos", {
        method: "POST",
        body: JSON.stringify({
          nombre: form.nombre,
          descripcion: form.descripcion,
          fechaHoraInicio,
          fechaHoraFin,
          tipoEventoNombre: form.tipoEventoNombre,
          estadoEvento: form.estadoEvento,
          idUbicacion,
        }),
      });
      if (!eventResponse.ok) {
        setErrorLocal(
          await apiErrorMessage(eventResponse, "No se pudo crear el evento"),
        );
        return;
      }

      const result: { id: number } = await eventResponse.json();
      setEventoCreadoId(result.id);
      if (imagenArchivo) {
        const datosImagen = new FormData();
        datosImagen.append("imagen", imagenArchivo);
        try {
          const resImagen = await apiFetch(`/eventos/${result.id}/imagen`, {
            method: "POST",
            body: datosImagen,
          });
          if (!resImagen.ok) {
            throw new Error(
              await apiErrorMessage(resImagen, "No se pudo subir la imagen"),
            );
          }
        } catch (uploadError) {
          setSuccess(
            "Evento creado. Podés volver a intentar subir la imagen desde Mis eventos.",
          );
          setErrorLocal(
            uploadError instanceof Error
              ? uploadError.message
              : "No se pudo subir la imagen",
          );
          setForm((current) => ({ ...current, nombre: "", descripcion: "" }));
          setImagenArchivo(null);
          return;
        }
      }

      setSuccess(
        "Evento creado correctamente. Ahora configurá sector y tarifa.",
      );
      setForm((current) => ({ ...current, nombre: "", descripcion: "" }));
      setImagenArchivo(null);
    } catch {
      setErrorLocal("No se pudo conectar con el servidor.");
    } finally {
      setSubmitting(false);
    }
  };

  const crearSector = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorLocal("");
    setMensaje("");
    try {
      const res = await apiFetch("/sectores", {
        method: "POST",
        body: JSON.stringify({
          nombre: sectorForm.nombre,
          capacidad: Number(sectorForm.capacidad),
        }),
      });
      if (!res.ok) {
        setErrorLocal(await apiErrorMessage(res, "No se pudo crear el sector"));
        return;
      }

      const sector: SectorOption = await res.json();
      setSectores((current) => [...current, sector]);
      setSectorId(sector.id);
      setSectorForm({ nombre: "", capacidad: "" });
      setMensaje(`Sector "${sector.nombre}" creado.`);
    } catch {
      setErrorLocal("No se pudo conectar con el servidor.");
    }
  };

  const crearTarifa = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorLocal("");
    setMensaje("");
    if (!eventoCreadoId || !sectorId) {
      setErrorLocal("Necesitás un evento y un sector para crear la tarifa.");
      return;
    }
    try {
      const res = await apiFetch("/tarifas-entrada", {
        method: "POST",
        body: JSON.stringify({
          eventoId: eventoCreadoId,
          sectorId,
          monto: Number(monto),
        }),
      });
      if (!res.ok) {
        setErrorLocal(await apiErrorMessage(res, "No se pudo crear la tarifa"));
        return;
      }

      setMonto("");
      setMensaje(
        "Tarifa creada. Ya podés ver el evento en el catálogo con disponibilidad real.",
      );
    } catch {
      setErrorLocal("No se pudo conectar con el servidor.");
    }
  };

  return {
    form,
    imagenArchivo,
    ubicacion,
    eventoCreadoId,
    sectores,
    sectorForm,
    sectorId,
    monto,
    errorLocal,
    success,
    mensaje,
    busy: submitting,
    handleChange,
    handleLocationChange,
    handleSubmit,
    setImagenArchivo,
    setSectorForm,
    setSectorId,
    setMonto,
    crearSector,
    crearTarifa,
  };
}
