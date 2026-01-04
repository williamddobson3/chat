'use client'

import React from 'react'
import { Message } from '../types'
import { Avatar } from '@/components/ui/Avatar'

interface MessageItemProps {
  message: Message
}

export function MessageItem({ message }: MessageItemProps) {
  const time = new Date(message.createdAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="flex gap-3 hover:bg-gray-50 p-2 rounded">
      <Avatar
        name={message.user?.name || 'Unknown'}
        src={message.user?.avatar}
        size="sm"
      />
      <div className="flex-1">
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-gray-900">
            {message.user?.name || 'Unknown'}
          </span>
          <span className="text-xs text-gray-500">{time}</span>
        </div>
        <p className="text-gray-700 mt-1 whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  )
}

