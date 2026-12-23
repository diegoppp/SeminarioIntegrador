import { useState, type FormEvent } from 'react'
import { apiFetch } from '@/lib/api'

// Lógica de la pantalla "Olvidé mi contraseña": pide el email y le avisa al back
export function useForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email.trim()) {
      setError('Ingresá tu email.')
      return
    }
    setError('')
    setLoading(true)

    try {
      const res = await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      })

      if (res.status === 400) {
        setError('Ingresá un email válido.')
        return
      }
      if (!res.ok) {
        setError('No pudimos enviar el email. Intentalo de nuevo más tarde.')
        return
      }

      setSent(true)
    } catch {
      setError('No se pudo conectar con el servidor. Intentalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return { email, setEmail, error, loading, sent, handleSubmit }
}
