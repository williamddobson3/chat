'use client'

import { useEffect } from 'react'
import { useWorkspaceStore } from '@/store/workspace.store'
import { useChannelStore } from '@/store/channel.store'

export function useChannels() {
  const { activeWorkspaceId } = useWorkspaceStore()
  const { setChannels } = useChannelStore()

  useEffect(() => {
    if (!activeWorkspaceId) {
      setChannels([])
      return
    }

    const token = localStorage.getItem('token')
    fetch(`/api/channels?workspaceId=${activeWorkspaceId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setChannels(data.channels || [])
      })
      .catch((err) => {
        console.error('Failed to fetch channels:', err)
      })
  }, [activeWorkspaceId, setChannels])
}

