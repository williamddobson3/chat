'use client'

import React from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { SocketProvider } from '@/components/providers/SocketProvider'
import { useChannels } from '@/features/channel/hooks/useChannels'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  useChannels()

  return (
    <SocketProvider>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <TopBar />
          <main className="flex-1 overflow-hidden">{children}</main>
        </div>
      </div>
    </SocketProvider>
  )
}

