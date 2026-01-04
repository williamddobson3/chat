# 🚀 How to Run the Chat App

## Step 1: Create `.env` file

Create a file named `.env` in the root directory with:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/chat_app?schema=public"
JWT_SECRET="your-secret-key-here"
```

**Important:** Replace `user`, `password`, and connection details with your actual PostgreSQL credentials.

## Step 2: Setup Database

```bash
# Generate Prisma Client
npm run db:generate

# Create database tables
npm run db:migrate

# (Optional) Add test data
npm run db:seed
```

## Step 3: Start the Server

```bash
npm run dev
```

The app will be available at: **http://localhost:3000**

## Test Accounts (after seeding)

- Email: `alice@example.com` / Password: `password123`
- Email: `bob@example.com` / Password: `password123`

## Common Issues

### "Cannot find module '@prisma/client'"
**Solution:** Run `npm run db:generate`

### "DATABASE_URL is not set"
**Solution:** Create `.env` file with your database connection string

### "Port 3000 already in use"
**Solution:** Change the port in `server.ts` or set `PORT=3001 npm run dev`

### Database connection errors
- Make sure PostgreSQL is running
- Check your `.env` file has correct `DATABASE_URL`
- Verify the database `chat_app` exists

## Need Help?

Check `QUICK_START.md` for more detailed instructions.

