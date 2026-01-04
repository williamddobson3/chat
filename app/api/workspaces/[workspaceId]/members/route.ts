import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> }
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

    const { workspaceId } = await params
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ message: 'Email is required' }, { status: 400 })
    }

    // Verify user is member of workspace
    const currentMember = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId: session.user.id,
      },
    })

    if (!currentMember) {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 })
    }

    // Find user by email
    const userToInvite = await prisma.user.findUnique({
      where: { email },
    })

    if (!userToInvite) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 })
    }

    // Check if user is already a member
    const existingMember = await prisma.workspaceMember.findFirst({
      where: {
        workspaceId,
        userId: userToInvite.id,
      },
    })

    if (existingMember) {
      return NextResponse.json({ message: 'User is already a member' }, { status: 400 })
    }

    // Add user to workspace
    await prisma.workspaceMember.create({
      data: {
        workspaceId,
        userId: userToInvite.id,
        role: 'member',
      },
    })

    // Add user to all public channels in the workspace
    const publicChannels = await prisma.channel.findMany({
      where: {
        workspaceId,
        isPrivate: false,
      },
    })

    for (const channel of publicChannels) {
      await prisma.channelMember.upsert({
        where: {
          channelId_userId: {
            channelId: channel.id,
            userId: userToInvite.id,
          },
        },
        update: {},
        create: {
          channelId: channel.id,
          userId: userToInvite.id,
        },
      })
    }

    return NextResponse.json({
      message: 'User added to workspace',
      user: {
        id: userToInvite.id,
        email: userToInvite.email,
        name: userToInvite.name,
      },
    })
  } catch (error) {
    console.error('Add workspace member error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

