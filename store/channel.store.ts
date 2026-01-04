import { create } from 'zustand'

export interface Channel {
  id: string
  workspaceId: string
  name: string
  description?: string | null
  isPrivate: boolean
  lastMessageAt?: Date | null
}

interface ChannelState {
  channels: Channel[]
  activeChannelId: string | null
  setChannels: (channels: Channel[]) => void
  setActiveChannel: (channelId: string | null) => void
  getActiveChannel: () => Channel | null
  addChannel: (channel: Channel) => void
  updateChannel: (channelId: string, updates: Partial<Channel>) => void
}

export const useChannelStore = create<ChannelState>((set, get) => ({
  channels: [],
  activeChannelId: null,
  setChannels: (channels) => set({ channels }),
  setActiveChannel: (channelId) => set({ activeChannelId: channelId }),
  getActiveChannel: () => {
    const { channels, activeChannelId } = get()
    return channels.find((c) => c.id === activeChannelId) || null
  },
  addChannel: (channel) =>
    set((state) => ({
      channels: [...state.channels, channel],
    })),
  updateChannel: (channelId, updates) =>
    set((state) => ({
      channels: state.channels.map((c) => (c.id === channelId ? { ...c, ...updates } : c)),
    })),
}))

