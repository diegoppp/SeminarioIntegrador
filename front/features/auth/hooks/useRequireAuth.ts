'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getSession } from '@/lib/auth'

export function useRequireAuth(adminOnly = false) {
  const router = useRouter()
  const [authorized, setAuthorized] = useState(false)

  useEffect(() => {
    const session = getSession()
    if (!session.isAuthenticated) {
      router.push('/login')
      return
    }
    if (adminOnly && !session.isAdmin) {
      router.push('/')
      return
    }
    setAuthorized(true)
  }, [adminOnly, router])

  return authorized
}
