'use client'

import { useState } from 'react'
import { sendMessage } from '../services/message.api'
import { useChannelStore } from '@/store/channel.store'

export function useSendMessage() {
  const { activeChannelId } = useChannelStore()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const send = async (content: string) => {
    if (!activeChannelId) {
      setError('No channel selected')
      return
    }

    if (!content.trim()) {
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      await sendMessage({ channelId: activeChannelId, content: content.trim() })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message')
    } finally {
      setIsLoading(false)
    }
  }

  return { send, isLoading, error }
}

