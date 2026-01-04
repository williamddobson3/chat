export interface CreateWorkspaceData {
  name: string
  description?: string
}

export interface Workspace {
  id: string
  name: string
  slug: string
  description?: string | null
  ownerId: string
}

export async function createWorkspace(data: CreateWorkspaceData): Promise<Workspace> {
  const token = localStorage.getItem('token')
  const res = await fetch('/api/workspaces', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.message || 'Failed to create workspace')
  }

  const result = await res.json()
  return result.workspace
}

