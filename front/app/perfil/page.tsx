"use client";

import Link from "next/link";
import { ArrowRight, Ticket } from "lucide-react";
import Eyebrow from "@/components/ui/Eyebrow";
import PageLayout from "@/components/ui/PageLayout";
import { useRequireAuth } from "@/features/auth/hooks/useRequireAuth";
import AccountDetails from "@/features/profile/components/AccountDetails";
import ProfileForm from "@/features/profile/components/ProfileForm";
import { useProfile } from "@/features/profile/hooks/useProfile";

export default function PerfilPage() {
  const authorized = useRequireAuth();
  const {
    profile,
    form,
    setField,
    loading,
    loadError,
    saving,
    error,
    success,
    handleSubmit,
  } = useProfile(authorized);

  return (
    <PageLayout>
      <Eyebrow>Mi cuenta</Eyebrow>
      <h1 className="mt-2 font-serif text-4xl tracking-tight">Mi perfil</h1>

      {loadError && <p className="mt-5 text-sm text-red-400">{loadError}</p>}
      {loading && (
        <p className="mt-6 text-sm text-muted-foreground">Cargando...</p>
      )}

      {profile && (
        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
          <ProfileForm
            form={form}
            saving={saving}
            error={error}
            success={success}
            onFieldChange={setField}
            onSubmit={handleSubmit}
          />
          <div className="grid gap-6">
            <AccountDetails profile={profile} />
            <Link
              href="/mis-entradas"
              className="flex items-center gap-3 rounded-lg border border-border bg-card p-6 text-sm font-medium text-foreground no-underline hover:border-primary"
            >
              <Ticket size={18} className="text-primary" />
              Mis entradas
              <ArrowRight size={16} className="ml-auto" />
            </Link>
          </div>
        </div>
      )}
    </PageLayout>
  );
}
