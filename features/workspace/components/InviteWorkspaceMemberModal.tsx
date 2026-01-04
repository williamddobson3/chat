'use client'

import React, { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useWorkspaceStore } from '@/store/workspace.store'

interface InviteWorkspaceMemberModalProps {
  isOpen: boolean
  onClose: () => void
  workspaceId: string
}

export function InviteWorkspaceMemberModal({
  isOpen,
  onClose,
  workspaceId,
}: InviteWorkspaceMemberModalProps) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { setWorkspaces } = useWorkspaceStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/workspaces/${workspaceId}/members`, {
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
      setSuccess(`Successfully added ${data.user.name} to the workspace!`)
      setEmail('')

      // Refresh workspaces
      const bootstrapRes = await fetch('/api/bootstrap', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (bootstrapRes.ok) {
        const bootstrapData = await bootstrapRes.json()
        setWorkspaces(bootstrapData.workspaces)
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
    <Modal isOpen={isOpen} onClose={onClose} title="Invite to Workspace">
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
          Enter the email address of the user you want to invite. They must already have an account.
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

