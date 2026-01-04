'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { bootstrap } from '@/services/bootstrap.service'
import { useSessionStore } from '@/store/session.store'
import { useWorkspaceStore } from '@/store/workspace.store'
import { useChannelStore } from '@/store/channel.store'

export function BootstrapProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { setUser, setToken, isAuthenticated } = useSessionStore()
  const { setWorkspaces, setActiveWorkspace } = useWorkspaceStore()
  const { setChannels, setActiveChannel } = useChannelStore()
  const [isLoading, setIsLoading] = useState(true)
  const [isMounted, setIsMounted] = useState(false)

  // Track if component is mounted (client-side only)
  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (!isMounted) return

    let mounted = true
    const token = localStorage.getItem('token')
    
    if (!token) {
      setIsLoading(false)
      if (pathname?.startsWith('/app')) {
        router.push('/login')
      }
      return
    }

    setToken(token)

    bootstrap(token)
      .then((data) => {
        if (!mounted) return
        setUser(data.user)
        setWorkspaces(data.workspaces)
        setActiveWorkspace(data.activeWorkspaceId)
        setChannels(data.channels)
        setActiveChannel(data.activeChannelId)
        setIsLoading(false)
      })
      .catch((error) => {
        if (!mounted) return
        console.error('Bootstrap error:', error)
        localStorage.removeItem('token')
        setIsLoading(false)
        if (pathname?.startsWith('/app')) {
          router.push('/login')
        }
      })

    return () => {
      mounted = false
    }
  }, [isMounted, pathname, router, setUser, setToken, setWorkspaces, setActiveWorkspace, setChannels, setActiveChannel])

  // Show loading only on client-side and only for /app routes
  if (!isMounted || !isLoading || !pathname?.startsWith('/app')) {
    return <>{children}</>
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-gray-500">Loading...</div>
    </div>
  )
}

