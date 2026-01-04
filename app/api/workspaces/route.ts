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

    const { name, description } = await request.json()

    if (!name) {
      return NextResponse.json({ message: 'Workspace name is required' }, { status: 400 })
    }

    // Generate slug from name
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    // Check if slug already exists
    const existing = await prisma.workspace.findUnique({ where: { slug } })
    if (existing) {
      return NextResponse.json({ message: 'Workspace with this name already exists' }, { status: 400 })
    }

    // Create workspace
    const workspace = await prisma.workspace.create({
      data: {
        name,
        slug,
        description: description || null,
        ownerId: session.user.id,
      },
    })

    // Add creator as owner
    await prisma.workspaceMember.create({
      data: {
        workspaceId: workspace.id,
        userId: session.user.id,
        role: 'owner',
      },
    })

    // Create default general channel
    const generalChannel = await prisma.channel.create({
      data: {
        workspaceId: workspace.id,
        name: 'general',
        isPrivate: false,
      },
    })

    await prisma.channelMember.create({
      data: {
        channelId: generalChannel.id,
        userId: session.user.id,
      },
    })

    return NextResponse.json({
      workspace: {
        id: workspace.id,
        name: workspace.name,
        slug: workspace.slug,
        description: workspace.description,
        ownerId: workspace.ownerId,
      },
    })
  } catch (error) {
    console.error('Create workspace error:', error)
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 })
  }
}

