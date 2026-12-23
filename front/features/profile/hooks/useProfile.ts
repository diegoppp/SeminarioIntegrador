import { useEffect, useState, type FormEvent } from "react";
import { apiErrorMessage, apiFetch } from "@/lib/api";
import type {
  Profile,
  ProfileFormValues,
} from "@/features/profile/types/profile";

const EMPTY_FORM: ProfileFormValues = {
  nombre: "",
  apellido: "",
  telefono: "",
  provincia: "",
  fechaNacimiento: "",
};

function toFormValues(profile: Profile): ProfileFormValues {
  return {
    nombre: profile.nombre,
    apellido: profile.apellido,
    telefono: profile.telefono ?? "",
    provincia: profile.provincia ?? "",
    // El input de fecha espera YYYY-MM-DD; el back puede sumarle la hora
    fechaNacimiento: profile.fechaNacimiento?.slice(0, 10) ?? "",
  };
}

export function useProfile(authorized: boolean) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState<ProfileFormValues>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!authorized) return;

    let active = true;
    const cargar = async () => {
      try {
        const res = await apiFetch("/auth/me");
        if (!res.ok) {
          throw new Error(
            res.status === 401
              ? "Tu sesión venció. Volvé a iniciar sesión."
              : await apiErrorMessage(res, "No se pudieron cargar tus datos."),
          );
        }
        const data: Profile = await res.json();
        if (active) {
          setProfile(data);
          setForm(toFormValues(data));
        }
      } catch (requestError) {
        if (active) {
          // fetch lanza TypeError cuando no llega al servidor
          setLoadError(
            requestError instanceof Error &&
              !(requestError instanceof TypeError)
              ? requestError.message
              : "No se pudo conectar con el servidor. Intentalo de nuevo.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void cargar();
    return () => {
      active = false;
    };
  }, [authorized]);

  const setField = (field: keyof ProfileFormValues, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!profile) return;
    setError("");
    setSuccess("");

    const values: ProfileFormValues = {
      nombre: form.nombre.trim(),
      apellido: form.apellido.trim(),
      telefono: form.telefono.trim(),
      provincia: form.provincia.trim(),
      fechaNacimiento: form.fechaNacimiento,
    };
    if (Object.values(values).some((value) => !value)) {
      setError("Completá todos los campos.");
      return;
    }
    if (values.fechaNacimiento > new Date().toISOString().slice(0, 10)) {
      setError("La fecha de nacimiento no puede ser futura.");
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch(`/users/${profile.id}`, {
        method: "PATCH",
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        setError(
          res.status === 401
            ? "Tu sesión venció. Volvé a iniciar sesión."
            : await apiErrorMessage(res, "No se pudieron guardar los cambios."),
        );
        return;
      }
      const updated: Profile = await res.json();
      setProfile(updated);
      setForm(toFormValues(updated));
      setSuccess("Cambios guardados.");
    } catch {
      setError("No se pudo conectar con el servidor. Intentalo de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  return {
    profile,
    form,
    setField,
    loading,
    loadError,
    saving,
    error,
    success,
    handleSubmit,
  };
}
