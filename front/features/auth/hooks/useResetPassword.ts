import { useState, type FormEvent } from 'react'
import { apiFetch, apiErrorMessage } from '@/lib/api'

const MIN_PASSWORD_LENGTH = 8

// Lógica de la pantalla "Nueva contraseña": el token viene en el link del email
export function useResetPassword(token: string | null) {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`)
      return
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }
    setError('')
    setLoading(true)

    try {
      const res = await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      })

      if (!res.ok) {
        setError(await apiErrorMessage(res, 'No se pudo cambiar la contraseña.'))
        return
      }

      setDone(true)
    } catch {
      setError('No se pudo conectar con el servidor. Intentalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const toggleShowPassword = () => setShowPassword(s => !s)

  return {
    password, setPassword,
    confirmPassword, setConfirmPassword,
    showPassword, toggleShowPassword,
    error, loading, done, handleSubmit,
  }
}
