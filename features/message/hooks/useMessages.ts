'use client'

import { useState, useEffect } from 'react'
import { Message } from '../types'
import { getMessages } from '../services/message.api'
import { useChannelStore } from '@/store/channel.store'
import { useSocketStore } from '@/store/socket.store'

export function useMessages() {
  const { activeChannelId } = useChannelStore()
  const { socket } = useSocketStore()
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!activeChannelId) {
      setMessages([])
      return
    }

    setIsLoading(true)
    setError(null)

    getMessages(activeChannelId)
      .then((data) => {
        setMessages(data)
        setIsLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setIsLoading(false)
      })
  }, [activeChannelId])

  useEffect(() => {
    if (!socket || !activeChannelId) return

    const handleNewMessage = (message: Message) => {
      if (message.channelId === activeChannelId) {
        setMessages((prev) => [...prev, message])
      }
    }

    const handleMessageUpdate = (message: Message) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === message.id ? message : m))
      )
    }

    socket.on('message:new', handleNewMessage)
    socket.on('message:update', handleMessageUpdate)

    return () => {
      socket.off('message:new', handleNewMessage)
      socket.off('message:update', handleMessageUpdate)
    }
  }, [socket, activeChannelId])

  return { messages, isLoading, error, setMessages }
}

