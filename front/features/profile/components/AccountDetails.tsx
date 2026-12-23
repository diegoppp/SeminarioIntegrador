import { ROLE_LABELS, type Profile } from "@/features/profile/types/profile";

export default function AccountDetails({ profile }: { profile: Profile }) {
  const datos = [
    { label: "Email", value: profile.email },
    { label: "DNI", value: profile.dni },
    { label: "Tipo de cuenta", value: ROLE_LABELS[profile.rol] },
  ];

  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <h2 className="text-lg font-medium">Tu cuenta</h2>
      <dl className="mt-4 grid gap-4">
        {datos.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-xs font-bold text-muted-foreground">{label}</dt>
            <dd className="m-0 mt-1 break-words text-sm">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
        Estos datos identifican tu cuenta y no se pueden cambiar desde acá.
      </p>
    </section>
  );
}
