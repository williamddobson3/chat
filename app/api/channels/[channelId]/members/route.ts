import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ channelId: string }> }
) {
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

    const { channelId } = await params
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ message: 'Email is required' }, { status: 400 })
    }

    // Get channel and verify user is member of workspace
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: { workspace: true },
    })

    if (!channel) {
      return NextResponse.json({ message: 'Channel not found' }, { status: 404 })
    }

    // Verify user is member of workspace
    const workspaceMember = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId: channel.workspaceId,
        userId: session.user.id,
      },
    })

    if (!workspaceMember) {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 })
    }

    // For private channels, verify user is already a member
    if (channel.isPrivate) {
      const channelMember = await prisma.channelMember.findFirst({
        where: {
          channelId,
          userId: session.user.id,
        },
      })

      if (!channelMember) {
        return NextResponse.json({ message: 'Access denied to private channel' }, { status: 403 })
      }
    }

    // Find user by email
    const userToInvite = await prisma.user.findUnique({
      where: { email },
    })

    if (!userToInvite) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 })
    }

    // Verify user is member of workspace
    const userWorkspaceMember = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId: channel.workspaceId,
        userId: userToInvite.id,
      },
    })

    if (!userWorkspaceMember) {
      return NextResponse.json({ message: 'User must be a workspace member first' }, { status: 400 })
    }

    // Check if user is already a channel member
    const existingMember = await prisma.channelMember.findFirst({
      where: {
        channelId,
        userId: userToInvite.id,
      },
    })

    if (existingMember) {
      return NextResponse.json({ message: 'User is already a member of this channel' }, { status: 400 })
    }

    // Add user to channel
    await prisma.channelMember.create({
      data: {
        channelId,
        userId: userToInvite.id,
      },
    })

    return NextResponse.json({
      message: 'User added to channel',
      user: {
        id: userToInvite.id,
        email: userToInvite.email,
        name: userToInvite.name,
      },
    })
  } catch (error) {
    console.error('Add channel member error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

