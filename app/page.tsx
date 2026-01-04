'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSessionStore } from '@/store/session.store'

export default function Home() {
  const router = useRouter()
  const { isAuthenticated } = useSessionStore()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token && isAuthenticated) {
      router.push('/app')
    } else {
      router.push('/login')
    }
  }, [router, isAuthenticated])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-gray-500">Loading...</div>
    </div>
  )
}
