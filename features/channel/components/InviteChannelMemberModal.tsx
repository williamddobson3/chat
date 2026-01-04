'use client'

import React, { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useChannelStore } from '@/store/channel.store'
import { useWorkspaceStore } from '@/store/workspace.store'

interface InviteChannelMemberModalProps {
  isOpen: boolean
  onClose: () => void
  channelId: string
}

export function InviteChannelMemberModal({
  isOpen,
  onClose,
  channelId,
}: InviteChannelMemberModalProps) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { setChannels } = useChannelStore()
  const { activeWorkspaceId } = useWorkspaceStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/channels/${channelId}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.message || 'Failed to invite user')
      }

      const data = await res.json()
      setSuccess(`Successfully added ${data.user.name} to the channel!`)
      setEmail('')

      // Refresh channels
      if (activeWorkspaceId) {
        const channelsRes = await fetch(`/api/channels?workspaceId=${activeWorkspaceId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (channelsRes.ok) {
          const channelsData = await channelsRes.json()
          setChannels(channelsData.channels || [])
        }
      }

      setTimeout(() => {
        onClose()
        setSuccess('')
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to invite user')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite to Channel">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="text-red-600 text-sm">{error}</div>}
        {success && <div className="text-green-600 text-sm">{success}</div>}
        <Input
          label="User Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="user@example.com"
        />
        <p className="text-xs text-gray-500">
          Enter the email address of a workspace member you want to add to this channel.
        </p>
        <div className="flex gap-2 justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Invite
          </Button>
        </div>
      </form>
    </Modal>
  )
}

