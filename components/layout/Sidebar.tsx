'use client'

import React, { useState } from 'react'
import { useWorkspaceStore } from '@/store/workspace.store'
import { useChannelStore } from '@/store/channel.store'
import { useUIStore } from '@/store/ui.store'
import { useSwitchChannel } from '@/features/channel/hooks/useSwitchChannel'
import { CreateWorkspaceModal } from '@/features/workspace/components/CreateWorkspaceModal'
import { CreateChannelModal } from '@/features/channel/components/CreateChannelModal'
import { InviteWorkspaceMemberModal } from '@/features/workspace/components/InviteWorkspaceMemberModal'

export function Sidebar() {
  const { workspaces, activeWorkspaceId, setActiveWorkspace } = useWorkspaceStore()
  const { channels, activeChannelId } = useChannelStore()
  const { sidebarOpen, setSidebarOpen } = useUIStore()
  const { switchChannel } = useSwitchChannel()
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false)
  const [showCreateChannel, setShowCreateChannel] = useState(false)
  const [showInviteWorkspace, setShowInviteWorkspace] = useState(false)

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId)
  const workspaceChannels = channels.filter((c) => c.workspaceId === activeWorkspaceId)

  if (!sidebarOpen) {
    return (
      <button
        onClick={() => setSidebarOpen(true)}
        className="fixed left-0 top-0 z-40 p-2 bg-gray-800 text-white"
      >
        ☰
      </button>
    )
  }

  return (
    <div className="w-64 bg-gray-900 text-white flex flex-col h-screen">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold">Chat App</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>
        
        {/* Workspace Switcher */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-gray-400 uppercase">Workspaces</label>
            <div className="flex gap-1">
              <button
                onClick={() => activeWorkspaceId && setShowInviteWorkspace(true)}
                className="text-green-400 hover:text-green-300 text-sm"
                title="Invite to workspace"
                disabled={!activeWorkspaceId}
              >
                👤
              </button>
              <button
                onClick={() => setShowCreateWorkspace(true)}
                className="text-blue-400 hover:text-blue-300 text-lg font-bold"
                title="Create workspace"
              >
                +
              </button>
            </div>
          </div>
          {workspaces.map((workspace) => (
            <button
              key={workspace.id}
              onClick={() => setActiveWorkspace(workspace.id)}
              className={`w-full text-left px-3 py-2 rounded ${
                activeWorkspaceId === workspace.id
                  ? 'bg-blue-600'
                  : 'hover:bg-gray-800'
              }`}
            >
              {workspace.name}
            </button>
          ))}
        </div>
      </div>

      {/* Channels */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeWorkspace && (
          <>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-semibold text-gray-400 uppercase">
                  {activeWorkspace.name}
                </h2>
                <button
                  onClick={() => setShowCreateChannel(true)}
                  className="text-blue-400 hover:text-blue-300 text-lg font-bold"
                  title="Create channel"
                >
                  +
                </button>
              </div>
              <div className="space-y-1">
                {workspaceChannels.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => switchChannel(channel.id)}
                    className={`w-full text-left px-3 py-2 rounded flex items-center ${
                      activeChannelId === channel.id
                        ? 'bg-gray-700'
                        : 'hover:bg-gray-800'
                    }`}
                  >
                    <span className="mr-2">#</span>
                    {channel.name}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
      
      <CreateWorkspaceModal
        isOpen={showCreateWorkspace}
        onClose={() => setShowCreateWorkspace(false)}
      />
      <CreateChannelModal
        isOpen={showCreateChannel}
        onClose={() => setShowCreateChannel(false)}
      />
      {activeWorkspaceId && (
        <InviteWorkspaceMemberModal
          isOpen={showInviteWorkspace}
          onClose={() => setShowInviteWorkspace(false)}
          workspaceId={activeWorkspaceId}
        />
      )}
    </div>
  )
}

