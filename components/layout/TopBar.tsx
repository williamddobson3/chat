'use client'

import React from 'react'
import { useChannelStore } from '@/store/channel.store'
import { useSessionStore } from '@/store/session.store'
import { Avatar } from '@/components/ui/Avatar'

export function TopBar() {
  const { getActiveChannel } = useChannelStore()
  const { user } = useSessionStore()
  const activeChannel = getActiveChannel()

  return (
    <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div>
        {activeChannel && (
          <div>
            <h2 className="text-lg font-semibold">#{activeChannel.name}</h2>
            {activeChannel.description && (
              <p className="text-sm text-gray-500">{activeChannel.description}</p>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center gap-4">
        {user && (
          <div className="flex items-center gap-2">
            <Avatar name={user.name} src={user.avatar} size="sm" />
            <span className="text-sm font-medium">{user.name}</span>
          </div>
        )}
      </div>
    </div>
  )
}

