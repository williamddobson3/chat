import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

dotenv.config()

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL is not set')
}

const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)

const prisma = new PrismaClient({ adapter })


async function main() {
  console.log('Seeding database...')

  // Create users
  const hashedPassword = await bcrypt.hash('password123', 10)

  const user1 = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      name: 'Alice',
      password: hashedPassword,
    },
  })

  const user2 = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      name: 'Bob',
      password: hashedPassword,
    },
  })

  console.log('Created users:', { user1: user1.email, user2: user2.email })

  // Create workspace
  const workspace = await prisma.workspace.upsert({
    where: { slug: 'demo-workspace' },
    update: {},
    create: {
      name: 'Demo Workspace',
      slug: 'demo-workspace',
      description: 'A demo workspace for testing',
      ownerId: user1.id,
    },
  })

  // Add members to workspace
  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: user1.id,
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      userId: user1.id,
      role: 'owner',
    },
  })

  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: user2.id,
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      userId: user2.id,
      role: 'member',
    },
  })

  console.log('Created workspace:', workspace.name)

  // Create channels
  const generalChannel = await prisma.channel.upsert({
    where: {
      workspaceId_name: {
        workspaceId: workspace.id,
        name: 'general',
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: 'general',
      description: 'General discussion',
      isPrivate: false,
    },
  })

  const randomChannel = await prisma.channel.upsert({
    where: {
      workspaceId_name: {
        workspaceId: workspace.id,
        name: 'random',
      },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: 'random',
      description: 'Random chat',
      isPrivate: false,
    },
  })

  // Add members to channels
  await prisma.channelMember.createMany({
    skipDuplicates: true,
    data: [
      { channelId: generalChannel.id, userId: user1.id },
      { channelId: generalChannel.id, userId: user2.id },
      { channelId: randomChannel.id, userId: user1.id },
      { channelId: randomChannel.id, userId: user2.id },
    ],
  })

  console.log('Created channels:', [generalChannel.name, randomChannel.name])

  // Create some sample messages
  await prisma.message.createMany({
    skipDuplicates: true,
    data: [
      {
        channelId: generalChannel.id,
        userId: user1.id,
        content: 'Hello everyone! Welcome to the demo workspace.',
      },
      {
        channelId: generalChannel.id,
        userId: user2.id,
        content: 'Hi Alice! Thanks for setting this up.',
      },
      {
        channelId: generalChannel.id,
        userId: user1.id,
        content: 'Feel free to explore the channels and start chatting!',
      },
    ],
  })

  console.log('Created sample messages')

  console.log('Seeding completed!')
  console.log('\nTest credentials:')
  console.log('User 1: alice@example.com / password123')
  console.log('User 2: bob@example.com / password123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

