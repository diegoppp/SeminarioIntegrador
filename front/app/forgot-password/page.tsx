'use client'

import Link from 'next/link'
import { ArrowRight, Mail, MailCheck, Ticket } from 'lucide-react'
import { useForgotPassword } from '@/features/auth/hooks/useForgotPassword'
import InputField from '@/components/ui/InputField'
import AuthShell from '@/features/auth/components/AuthShell'
import Eyebrow from '@/components/ui/Eyebrow'
import PrimaryAction from '@/components/ui/PrimaryAction'

export default function ForgotPasswordPage() {
  const { email, setEmail, error, loading, sent, handleSubmit } = useForgotPassword()

  return (
    <AuthShell brandIcon={<Ticket size={19} />}>
      {sent ? (
        <div className="text-center">
          <MailCheck size={42} className="mx-auto text-primary" />
          <h1 className="mt-4 font-serif text-3xl font-normal tracking-tight">Revisá tu email</h1>
          <p className="my-3 text-sm leading-relaxed text-muted-foreground">
            Si hay una cuenta con ese email, te enviamos un link para crear una contraseña nueva. Vence en 1 hora.
          </p>
        </div>
      ) : (
        <>
          <Eyebrow>Recuperar acceso</Eyebrow>
          <h1 className="mt-2 font-serif text-4xl font-normal leading-tight tracking-tight">¿Olvidaste tu contraseña?</h1>
          <p className="my-2.5 mb-6 text-sm leading-relaxed text-muted-foreground">Ingresá tu email y te mandamos un link para crear una nueva.</p>

          <form onSubmit={handleSubmit} noValidate>
            <InputField
              label="Email"
              icon={<Mail size={17} />}
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="tu@email.com"
              autoComplete="email"
            />

            {error && <p className="mb-3.5 text-xs text-[#d96b5f]">{error}</p>}

            <PrimaryAction className="mt-1 flex w-full items-center justify-center gap-2 rounded-[7px] py-3.5 disabled:cursor-default disabled:opacity-60" disabled={loading}>
              {loading ? 'Enviando…' : 'Enviar link'} <ArrowRight size={17} />
            </PrimaryAction>
          </form>
        </>
      )}

      <p className="mt-6 text-center text-[13px] text-muted-foreground"><Link href="/login" className="font-bold text-primary no-underline">Volver a iniciar sesión</Link></p>
    </AuthShell>
  )
}
