'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowRight, CheckCircle2, Lock, Ticket, TriangleAlert } from 'lucide-react'
import { useResetPassword } from '@/features/auth/hooks/useResetPassword'
import InputField from '@/components/ui/InputField'
import PasswordVisibilityToggle from '@/components/ui/PasswordVisibilityToggle'
import AuthShell from '@/features/auth/components/AuthShell'
import Eyebrow from '@/components/ui/Eyebrow'
import PrimaryAction from '@/components/ui/PrimaryAction'

const actionClassName =
  'mt-1 flex w-full items-center justify-center gap-2 rounded-[7px] py-3.5 no-underline disabled:cursor-default disabled:opacity-60'

function ResetPasswordContent() {
  const token = useSearchParams().get('token')
  const {
    password, setPassword,
    confirmPassword, setConfirmPassword,
    showPassword, toggleShowPassword,
    error, loading, done, handleSubmit,
  } = useResetPassword(token)

  if (!token) {
    return (
      <AuthShell brandIcon={<Ticket size={19} />} cardClassName="text-center">
        <TriangleAlert size={42} className="mx-auto text-[#d96b5f]" />
        <h1 className="mt-4 font-serif text-3xl font-normal tracking-tight">El link no es válido</h1>
        <p className="my-3 text-sm leading-relaxed text-muted-foreground">Abrí el link completo desde el email o pedí uno nuevo.</p>
        <PrimaryAction href="/forgot-password" className={actionClassName}>
          Pedir un link nuevo <ArrowRight size={17} />
        </PrimaryAction>
      </AuthShell>
    )
  }

  if (done) {
    return (
      <AuthShell brandIcon={<Ticket size={19} />} cardClassName="text-center">
        <CheckCircle2 size={42} className="mx-auto text-[#4c9b61]" />
        <h1 className="mt-4 font-serif text-3xl font-normal tracking-tight">Contraseña actualizada</h1>
        <p className="my-3 text-sm leading-relaxed text-muted-foreground">Ya podés ingresar con tu contraseña nueva.</p>
        <PrimaryAction href="/login" className={actionClassName}>
          Iniciar sesión <ArrowRight size={17} />
        </PrimaryAction>
      </AuthShell>
    )
  }

  const visibilityToggle = (label: string) => (
    <PasswordVisibilityToggle showPassword={showPassword} onToggle={toggleShowPassword} label={label} />
  )

  return (
    <AuthShell brandIcon={<Ticket size={19} />}>
      <Eyebrow>Recuperar acceso</Eyebrow>
      <h1 className="mt-2 font-serif text-4xl font-normal leading-tight tracking-tight">Creá una contraseña nueva</h1>
      <p className="my-2.5 mb-6 text-sm leading-relaxed text-muted-foreground">Tiene que tener al menos 8 caracteres.</p>

      <form onSubmit={handleSubmit} noValidate>
        <InputField
          label="Contraseña nueva"
          icon={<Lock size={17} />}
          rightSlot={visibilityToggle('la contraseña')}
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="new-password"
        />

        <InputField
          label="Repetí la contraseña"
          icon={<Lock size={17} />}
          rightSlot={visibilityToggle('la confirmación')}
          type={showPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="new-password"
        />

        {error && <p className="mb-3.5 text-xs text-[#d96b5f]">{error}</p>}

        <PrimaryAction className={actionClassName} disabled={loading}>
          {loading ? 'Guardando…' : 'Guardar contraseña'} <ArrowRight size={17} />
        </PrimaryAction>
      </form>

      <p className="mt-6 text-center text-[13px] text-muted-foreground">¿El link venció? <Link href="/forgot-password" className="font-bold text-primary no-underline">Pedí uno nuevo</Link></p>
    </AuthShell>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordContent />
    </Suspense>
  )
}
