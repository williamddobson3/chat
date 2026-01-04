// Load environment variables first
import 'dotenv/config'

import { createServer } from 'http'
import { parse } from 'url'
import next from 'next'
import { Server } from 'socket.io'
import { verifyToken } from './lib/auth'
import { prisma } from './lib/prisma'

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = parseInt(process.env.PORT || '3000', 10)

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url!, true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
      res.statusCode = 500
      res.end('internal server error')
    }
  })

  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  })

  // Socket authentication middleware
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token

    if (!token) {
      return next(new Error('Authentication error'))
    }

    try {
      const payload = verifyToken(token)
      if (!payload) {
        return next(new Error('Invalid token'))
      }

      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
      })

      if (!user) {
        return next(new Error('User not found'))
      }

      socket.data.userId = user.id
      socket.data.user = user
      next()
    } catch (error) {
      next(new Error('Authentication error'))
    }
  })

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.data.userId}`)

    // Join workspace room
    socket.on('workspace:join', async ({ workspaceId }: { workspaceId: string }) => {
      const member = await prisma.workspaceMember.findFirst({
        where: {
          workspaceId,
          userId: socket.data.userId,
        },
      })

      if (member) {
        socket.join(`workspace:${workspaceId}`)
        console.log(`User ${socket.data.userId} joined workspace ${workspaceId}`)
      }
    })

    // Leave workspace room
    socket.on('workspace:leave', ({ workspaceId }: { workspaceId: string }) => {
      socket.leave(`workspace:${workspaceId}`)
      console.log(`User ${socket.data.userId} left workspace ${workspaceId}`)
    })

    // Join channel room
    socket.on('channel:join', async ({ channelId }: { channelId: string }) => {
      const member = await prisma.channelMember.findFirst({
        where: {
          channelId,
          userId: socket.data.userId,
        },
      })

      if (member) {
        socket.join(`channel:${channelId}`)
        console.log(`User ${socket.data.userId} joined channel ${channelId}`)
      }
    })

    // Leave channel room
    socket.on('channel:leave', ({ channelId }: { channelId: string }) => {
      socket.leave(`channel:${channelId}`)
      console.log(`User ${socket.data.userId} left channel ${channelId}`)
    })

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.data.userId}`)
    })
  })

  // Listen for new messages and broadcast to channel
  // This will be called from API routes
  global.io = io

  httpServer
    .once('error', (err) => {
      console.error(err)
      process.exit(1)
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`)
    })
})

// Extend global to include io
declare global {
  var io: Server | undefined
}

