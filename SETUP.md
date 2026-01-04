# Quick Setup Guide

## Step-by-Step Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Database

Create a `.env` file:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/chat_app?schema=public"
JWT_SECRET="your-secret-key-here"
```

**Note**: Make sure PostgreSQL is running and the database `chat_app` exists.

### 3. Initialize Database

```bash
# Generate Prisma Client
npm run db:generate

# Create database tables
npm run db:migrate

# Seed with sample data
npm run db:seed
```

### 4. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

## Test Accounts

After seeding:
- Email: `alice@example.com`, Password: `password123`
- Email: `bob@example.com`, Password: `password123`

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL in `.env`
- Verify database `chat_app` exists

### Socket Connection Issues
- Make sure the custom server is running (use `npm run dev`)
- Check browser console for connection errors
- Verify JWT_SECRET is set

### Build Issues
- Run `npm run db:generate` before building
- Clear `.next` folder and rebuild

## Project Structure Overview

- `app/` - Next.js routes and pages
- `components/` - Reusable UI components
- `features/` - Feature modules (auth, message, channel, etc.)
- `lib/` - Core utilities (auth, prisma, socket)
- `store/` - Zustand state stores
- `prisma/` - Database schema and migrations
- `server.ts` - Custom server with Socket.io

## Next Steps

1. Customize the UI in `components/`
2. Add more features in `features/`
3. Extend the database schema in `prisma/schema.prisma`
4. Add more API routes in `app/api/`

