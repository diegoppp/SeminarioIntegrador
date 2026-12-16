import type { FormEvent } from "react";
import PrimaryAction from "@/components/ui/PrimaryAction";
import type { RolSolicitado } from "@/features/requests/types/solicitudes";

interface RoleRequestFormProps {
  rolSolicitado: RolSolicitado;
  motivo: string;
  submitting: boolean;
  disabled: boolean;
  error: string;
  success: string;
  onRoleChange: (rol: RolSolicitado) => void;
  onReasonChange: (motivo: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function RoleRequestForm({
  rolSolicitado,
  motivo,
  submitting,
  disabled,
  error,
  success,
  onRoleChange,
  onReasonChange,
  onSubmit,
}: RoleRequestFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-5 rounded-lg border border-border bg-card p-8"
    >
      <div className="grid gap-2">
        <label className="text-sm font-medium">Rol solicitado</label>
        <select
          value={rolSolicitado}
          onChange={(event) =>
            onRoleChange(event.target.value as RolSolicitado)
          }
          className="rounded-md border border-border bg-background px-3 py-2.5 text-sm"
        >
          <option value="PRODUCTOR">Productor</option>
          <option value="ORGANIZADOR">Organizador</option>
        </select>
      </div>

      <div className="grid gap-2">
        <label className="text-sm font-medium">Motivo (opcional)</label>
        <textarea
          value={motivo}
          onChange={(event) => onReasonChange(event.target.value)}
          rows={4}
          maxLength={500}
          placeholder="Contanos por qué querés este rol..."
          className="rounded-md border border-border bg-background px-3 py-2.5 text-sm"
        />
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {success && <p className="text-sm text-emerald-400">{success}</p>}

      <PrimaryAction
        type="submit"
        disabled={submitting || disabled}
        className="w-full justify-center py-3 disabled:opacity-60"
      >
        {submitting
          ? "Enviando..."
          : disabled
            ? "Ya tenés una solicitud pendiente"
            : "Enviar solicitud"}
      </PrimaryAction>
    </form>
  );
}
