'use client'

import React, { useEffect } from 'react'
import { getSocket, disconnectSocket } from '@/lib/socket'
import { useSocketStore } from '@/store/socket.store'
import { useSessionStore } from '@/store/session.store'
import { useChannelStore } from '@/store/channel.store'

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { setSocket, setConnected } = useSocketStore()
  const { token, isAuthenticated } = useSessionStore()
  const { activeChannelId } = useChannelStore()

  useEffect(() => {
    if (!isAuthenticated || !token) {
      disconnectSocket()
      return
    }

    const socket = getSocket(token)

    socket.on('connect', () => {
      setSocket(socket)
      setConnected(true)
    })

    socket.on('disconnect', () => {
      setConnected(false)
    })

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error)
      setConnected(false)
    })

    return () => {
      socket.off('connect')
      socket.off('disconnect')
      socket.off('connect_error')
    }
  }, [isAuthenticated, token, setSocket, setConnected])

  useEffect(() => {
    const socket = useSocketStore.getState().socket
    if (!socket || !socket.connected || !activeChannelId) return

    // Join channel room
    socket.emit('channel:join', { channelId: activeChannelId })

    return () => {
      if (socket && activeChannelId) {
        socket.emit('channel:leave', { channelId: activeChannelId })
      }
    }
  }, [activeChannelId])

  return <>{children}</>
}

