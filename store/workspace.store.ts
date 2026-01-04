import { create } from 'zustand'

export interface Workspace {
  id: string
  name: string
  slug: string
  description?: string | null
  ownerId: string
}

interface WorkspaceState {
  workspaces: Workspace[]
  activeWorkspaceId: string | null
  setWorkspaces: (workspaces: Workspace[]) => void
  setActiveWorkspace: (workspaceId: string | null) => void
  getActiveWorkspace: () => Workspace | null
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  activeWorkspaceId: null,
  setWorkspaces: (workspaces) => set({ workspaces }),
  setActiveWorkspace: (workspaceId) => set({ activeWorkspaceId: workspaceId }),
  getActiveWorkspace: () => {
    const { workspaces, activeWorkspaceId } = get()
    return workspaces.find((w) => w.id === activeWorkspaceId) || null
  },
}))

