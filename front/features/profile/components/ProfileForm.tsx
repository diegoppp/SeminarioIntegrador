import type { FormEvent } from "react";
import { CalendarDays, MapPin, Phone, User } from "lucide-react";
import InputField from "@/components/ui/InputField";
import PrimaryAction from "@/components/ui/PrimaryAction";
import type { ProfileFormValues } from "@/features/profile/types/profile";

interface ProfileFormProps {
  form: ProfileFormValues;
  saving: boolean;
  error: string;
  success: string;
  onFieldChange: (field: keyof ProfileFormValues, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function ProfileForm({
  form,
  saving,
  error,
  success,
  onFieldChange,
  onSubmit,
}: ProfileFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-lg border border-border bg-card p-8 max-[800px]:p-5"
    >
      <h2 className="mb-5 text-lg font-medium">Tus datos</h2>

      <div className="grid gap-x-5 sm:grid-cols-2">
        <InputField
          label="Nombre"
          icon={<User size={17} />}
          value={form.nombre}
          onChange={(e) => onFieldChange("nombre", e.target.value)}
          autoComplete="given-name"
          maxLength={100}
          disabled={saving}
          required
        />
        <InputField
          label="Apellido"
          icon={<User size={17} />}
          value={form.apellido}
          onChange={(e) => onFieldChange("apellido", e.target.value)}
          autoComplete="family-name"
          maxLength={100}
          disabled={saving}
          required
        />
      </div>

      <InputField
        label="Teléfono"
        icon={<Phone size={17} />}
        type="tel"
        value={form.telefono}
        onChange={(e) => onFieldChange("telefono", e.target.value)}
        placeholder="11 2345 6789"
        autoComplete="tel"
        maxLength={30}
        disabled={saving}
        required
      />
      <InputField
        label="Provincia"
        icon={<MapPin size={17} />}
        value={form.provincia}
        onChange={(e) => onFieldChange("provincia", e.target.value)}
        placeholder="Buenos Aires"
        autoComplete="address-level1"
        maxLength={100}
        disabled={saving}
        required
      />
      <InputField
        label="Fecha de nacimiento"
        icon={<CalendarDays size={17} />}
        type="date"
        value={form.fechaNacimiento}
        onChange={(e) => onFieldChange("fechaNacimiento", e.target.value)}
        autoComplete="bday"
        disabled={saving}
        required
      />

      <div aria-live="polite">
        {error && <p className="mb-3.5 text-sm text-red-400">{error}</p>}
        {success && (
          <p className="mb-3.5 text-sm text-emerald-400">{success}</p>
        )}
      </div>

      <PrimaryAction
        type="submit"
        disabled={saving}
        className="w-full py-3.5 disabled:opacity-60"
      >
        {saving ? "Guardando..." : "Guardar cambios"}
      </PrimaryAction>
    </form>
  );
}
