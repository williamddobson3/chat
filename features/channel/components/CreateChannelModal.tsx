'use client'

import React, { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useWorkspaceStore } from '@/store/workspace.store'
import { useChannelStore } from '@/store/channel.store'

interface CreateChannelModalProps {
  isOpen: boolean
  onClose: () => void
}

export function CreateChannelModal({ isOpen, onClose }: CreateChannelModalProps) {
  const { activeWorkspaceId } = useWorkspaceStore()
  const { setChannels, addChannel } = useChannelStore()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeWorkspaceId) {
      setError('No workspace selected')
      return
    }

    setError('')
    setIsLoading(true)

    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/channels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          workspaceId: activeWorkspaceId,
          name: name.trim(),
          description: description.trim() || null,
          isPrivate,
        }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.message || 'Failed to create channel')
      }

      const { channel } = await res.json()
      
      // Add channel to store
      addChannel({
        id: channel.id,
        workspaceId: channel.workspaceId,
        name: channel.name,
        description: channel.description,
        isPrivate: channel.isPrivate,
      })

      // Reset form and close
      setName('')
      setDescription('')
      setIsPrivate(false)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create channel')
    } finally {
      setIsLoading(false)
    }
  }

  if (!activeWorkspaceId) {
    return (
      <Modal isOpen={isOpen} onClose={onClose} title="Create Channel">
        <div className="text-gray-500">Please select a workspace first</div>
        <div className="mt-4 flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </Modal>
    )
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Channel">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="text-red-600 text-sm">{error}</div>}
        <Input
          label="Channel Name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="general"
        />
        <Input
          label="Description (Optional)"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What's this channel about?"
        />
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isPrivate"
            checked={isPrivate}
            onChange={(e) => setIsPrivate(e.target.checked)}
            className="w-4 h-4"
          />
          <label htmlFor="isPrivate" className="text-sm text-gray-700">
            Private channel (only invited members can see it)
          </label>
        </div>
        <div className="flex gap-2 justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Create
          </Button>
        </div>
      </form>
    </Modal>
  )
}

