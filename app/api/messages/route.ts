import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Server } from 'socket.io'

declare global {
  var io: Server | undefined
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
    const channelId = searchParams.get('channelId')
    const limit = parseInt(searchParams.get('limit') || '50')

    if (!channelId) {
      return NextResponse.json({ message: 'Channel ID is required' }, { status: 400 })
    }

    // Verify user is member of channel
    const member = await prisma.channelMember.findFirst({
      where: {
        channelId,
        userId: session.user.id,
      },
    })

    if (!member) {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 })
    }

    const messages = await prisma.message.findMany({
      where: { channelId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
      take: limit,
    })

    return NextResponse.json({ messages })
  } catch (error) {
    console.error('Get messages error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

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

    const { channelId, content } = await request.json()

    if (!channelId || !content) {
      return NextResponse.json({ message: 'Channel ID and content are required' }, { status: 400 })
    }

    // Verify user is member of channel
    const member = await prisma.channelMember.findFirst({
      where: {
        channelId,
        userId: session.user.id,
      },
    })

    if (!member) {
      return NextResponse.json({ message: 'Access denied' }, { status: 403 })
    }

    const message = await prisma.message.create({
      data: {
        channelId,
        userId: session.user.id,
        content,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
    })

    // Update channel's lastMessageAt
    await prisma.channel.update({
      where: { id: channelId },
      data: { lastMessageAt: new Date() },
    })

    // Emit socket event to channel room
    if (global.io) {
      global.io.to(`channel:${channelId}`).emit('message:new', message)
    }

    return NextResponse.json(message)
  } catch (error) {
    console.error('Send message error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

