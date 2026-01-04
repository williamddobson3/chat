'use client'

import { useChannelStore } from '@/store/channel.store'
import { useSocketStore } from '@/store/socket.store'

export function useSwitchChannel() {
  const { setActiveChannel, activeChannelId } = useChannelStore()
  const { socket } = useSocketStore()

  const switchChannel = (channelId: string) => {
    // Leave current channel room
    if (activeChannelId && socket) {
      socket.emit('channel:leave', { channelId: activeChannelId })
    }

    // Set new active channel
    setActiveChannel(channelId)

    // Join new channel room
    if (socket) {
      socket.emit('channel:join', { channelId })
    }
  }

  return { switchChannel }
}

