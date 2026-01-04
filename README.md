# Chat App - Slack-like Chat Application

A modern, real-time chat application built with Next.js, featuring workspaces, channels, and real-time messaging.

## Features

- 🔐 **Authentication** - User registration and login
- 🏢 **Workspaces** - Multiple workspaces support
- channel **Channels** - Public and private channels
- 💬 **Real-time Messaging** - Socket.io powered real-time chat
- 🎨 **Modern UI** - Clean, responsive interface built with Tailwind CSS
- 📦 **State Management** - Zustand for client-side state
- 🗄️ **Database** - PostgreSQL with Prisma ORM

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Real-time**: Socket.io
- **Authentication**: JWT

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/chat_app?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
```

### 3. Set Up Database

```bash
# Generate Prisma Client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed the database with sample data
npm run db:seed
```

### 4. Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Default Test Accounts

After seeding, you can use these accounts:

- **User 1**: `alice@example.com` / `password123`
- **User 2**: `bob@example.com` / `password123`

## Project Structure

```
chat-app/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication routes
│   ├── app/               # Main application routes
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # Design system components
│   ├── layout/           # Layout components
│   └── providers/        # Context providers
├── features/             # Feature modules
│   ├── auth/             # Authentication feature
│   ├── channel/          # Channel feature
│   ├── message/          # Message feature
│   └── workspace/        # Workspace feature
├── lib/                  # Infrastructure
│   ├── auth.ts           # Authentication utilities
│   ├── prisma.ts         # Prisma client
│   └── socket.ts         # Socket.io client
├── prisma/               # Database schema
│   ├── schema.prisma     # Prisma schema
│   └── seed.ts           # Seed script
├── services/             # API services
├── store/                # Zustand stores
└── server.ts             # Custom server with Socket.io
```

## Architecture

The application follows a layered architecture:

1. **Routing Layer** (`app/`) - Handles routing and layouts
2. **Feature Layer** (`features/`) - Business logic organized by feature
3. **UI Layer** (`components/`) - Reusable UI components
4. **State Layer** (`store/`) - Global state management
5. **Data Access Layer** (`services/`) - API communication
6. **Infrastructure** (`lib/`) - Core utilities

## Key Concepts

### State-Driven Navigation

Unlike traditional apps, this chat app uses **state for navigation** rather than URL parameters. The active workspace and channel are stored in Zustand stores, not in the URL.

### Bootstrap API

The `/api/bootstrap` endpoint initializes the entire app state in one request, returning:
- User information
- Workspaces
- Active workspace
- Channels
- Active channel

### Real-time Updates

Socket.io handles real-time message updates. When a message is sent:
1. It's saved to the database via API
2. Socket server broadcasts to channel room
3. All connected clients receive the update

## Development

### Running in Development

```bash
npm run dev
```

### Building for Production

```bash
npm run build
npm start
```

### Database Migrations

```bash
# Create a new migration
npm run db:migrate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

## API Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout
- `GET /api/bootstrap` - Initialize app state
- `GET /api/channels?workspaceId=...` - Get channels
- `GET /api/messages?channelId=...` - Get messages
- `POST /api/messages` - Send a message

## Socket Events

### Client → Server
- `workspace:join` - Join workspace room
- `workspace:leave` - Leave workspace room
- `channel:join` - Join channel room
- `channel:leave` - Leave channel room

### Server → Client
- `message:new` - New message received
- `message:update` - Message updated

## License

MIT
