import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '')

    if (!token) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const session = await getSession(token)

    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }

    const user = session.user

    // Get user's workspaces
    const workspaceMembers = await prisma.workspaceMember.findMany({
      where: { userId: user.id },
      include: { workspace: true },
    })

    const workspaces = workspaceMembers.map((wm: { workspace: { id: string; name: string; slug: string; description: string | null; ownerId: string } }) => wm.workspace)

    // Get first workspace as active (or most recent)
    const activeWorkspace = workspaces[0] || null

    // Get channels for active workspace
    let channels: Array<{
      id: string
      workspaceId: string
      name: string
      description: string | null
      isPrivate: boolean
      lastMessageAt: Date | null
    }> = []
    if (activeWorkspace) {
      const channelMembers = await prisma.channelMember.findMany({
        where: {
          userId: user.id,
          channel: {
            workspaceId: activeWorkspace.id,
          },
        },
        include: { channel: true },
      })
      channels = channelMembers.map((cm: { channel: { id: string; workspaceId: string; name: string; description: string | null; isPrivate: boolean; lastMessageAt: Date | null } }) => cm.channel)
    }

    // Get first channel as active
    const activeChannel = channels[0] || null

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
      },
      workspaces,
      activeWorkspaceId: activeWorkspace?.id || null,
      channels,
      activeChannelId: activeChannel?.id || null,
    })
  } catch (error) {
    console.error('Bootstrap error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

