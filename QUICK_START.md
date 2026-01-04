# Quick Start Guide

## Prerequisites
- Node.js 18+ installed
- PostgreSQL database running
- Database `chat_app` created

## Setup Steps

### 1. Create `.env` file
Create a `.env` file in the root directory with:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/chat_app?schema=public"
JWT_SECRET="your-secret-key-here"
```

Replace `user`, `password`, and connection details with your PostgreSQL credentials.

### 2. Generate Prisma Client
```bash
npm run db:generate
```

### 3. Run Database Migrations
```bash
npm run db:migrate
```

### 4. Seed the Database (Optional)
```bash
npm run db:seed
```

This creates test users:
- `alice@example.com` / `password123`
- `bob@example.com` / `password123`

### 5. Start Development Server
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Troubleshooting

### "Cannot find module '@prisma/client'"
Run: `npm run db:generate`

### Database connection errors
- Check your `.env` file has correct `DATABASE_URL`
- Ensure PostgreSQL is running
- Verify database `chat_app` exists

### Port already in use
Change the port in `server.ts` or set `PORT` environment variable

## Project Structure
- `app/` - Next.js routes and pages
- `components/` - UI components
- `features/` - Feature modules (auth, message, channel)
- `lib/` - Core utilities (auth, prisma, socket)
- `store/` - Zustand state stores
- `prisma/` - Database schema
- `server.ts` - Custom server with Socket.io

