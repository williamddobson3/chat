'use client'

import React from 'react'
import { MessageList } from '@/features/message/components/MessageList'
import { MessageInput } from '@/features/message/components/MessageInput'
import { useChannelStore } from '@/store/channel.store'

export default function AppPage() {
  const { activeChannelId } = useChannelStore()

  if (!activeChannelId) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-gray-500">Select a channel to start chatting</div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      <MessageList />
      <MessageInput />
    </div>
  )
}

