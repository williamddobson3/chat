import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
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

    const { workspaceId, name, description, isPrivate } = await request.json()

    if (!workspaceId || !name) {
      return NextResponse.json({ message: 'Workspace ID and channel name are required' }, { status: 400 })
    }

    // Verify user is member of workspace
    const member = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId: session.user.id,
      },
    })

    if (!member) {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 })
    }

    // Check if channel name already exists in workspace
    const existing = await prisma.channel.findUnique({
      where: {
        workspaceId_name: {
          workspaceId,
          name,
        },
      },
    })

    if (existing) {
      return NextResponse.json({ message: 'Channel with this name already exists' }, { status: 400 })
    }

    // Create channel
    const channel = await prisma.channel.create({
      data: {
        workspaceId,
        name,
        description: description || null,
        isPrivate: isPrivate || false,
      },
    })

    // Add creator as member
    await prisma.channelMember.create({
      data: {
        channelId: channel.id,
        userId: session.user.id,
      },
    })

    return NextResponse.json({
      channel: {
        id: channel.id,
        workspaceId: channel.workspaceId,
        name: channel.name,
        description: channel.description,
        isPrivate: channel.isPrivate,
      },
    })
  } catch (error) {
    console.error('Create channel error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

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

    const { searchParams } = new URL(request.url)
    const workspaceId = searchParams.get('workspaceId')

    if (!workspaceId) {
      return NextResponse.json({ message: 'Workspace ID is required' }, { status: 400 })
    }

    // Verify user is member of workspace
    const member = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId: session.user.id,
      },
    })

    if (!member) {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 })
    }

    // Get channels user is member of
    const channelMembers = await prisma.channelMember.findMany({
      where: {
        userId: session.user.id,
        channel: {
          workspaceId,
        },
      },
      include: { channel: true },
      orderBy: { channel: { name: 'asc' } },
    })

    const channels = channelMembers.map((cm: { channel: { id: string; workspaceId: string; name: string; description: string | null; isPrivate: boolean; lastMessageAt: Date | null } }) => cm.channel)

    return NextResponse.json({ channels })
  } catch (error) {
    console.error('Get channels error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

