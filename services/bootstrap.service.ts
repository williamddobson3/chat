export interface BootstrapData {
  user: {
    id: string
    email: string
    name: string
    avatar?: string | null
  }
  workspaces: Array<{
    id: string
    name: string
    slug: string
    description?: string | null
    ownerId: string
  }>
  activeWorkspaceId: string | null
  channels: Array<{
    id: string
    workspaceId: string
    name: string
    description?: string | null
    isPrivate: boolean
    lastMessageAt?: Date | null
  }>
  activeChannelId: string | null
}

export async function bootstrap(token: string): Promise<BootstrapData> {
  const res = await fetch('/api/bootstrap', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    throw new Error('Failed to bootstrap')
  }

  const data = await res.json()
  return {
    ...data,
    channels: (data.channels || []).map((c: any) => ({
      ...c,
      lastMessageAt: c.lastMessageAt ? new Date(c.lastMessageAt) : null,
    })),
  }
}

