# ✅ How to Run the Project

## Quick Start (3 Steps)

### 1️⃣ Create `.env` file
Create `.env` in the root directory:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/chat_app?schema=public"
JWT_SECRET="dev-secret-key"
```

### 2️⃣ Setup Database
```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 3️⃣ Start Server
```bash
npm run dev
```

Then open: **http://localhost:3000**

---

## What Each Command Does

- `npm run db:generate` - Generates Prisma Client (required after schema changes)
- `npm run db:migrate` - Creates database tables
- `npm run db:seed` - Adds test users (alice@example.com / password123)
- `npm run dev` - Starts the development server

---

## If You Get Errors

### Error: "Cannot find module '@prisma/client'"
→ Run: `npm run db:generate`

### Error: "DATABASE_URL is not set"
→ Create `.env` file (see step 1)

### Error: "Database connection failed"
→ Check your PostgreSQL is running and `.env` has correct connection string

### Error: "Port 3000 already in use"
→ Use: `PORT=3001 npm run dev`

---

## Test the App

After starting, you can:
1. Go to http://localhost:3000
2. Click "Sign Up" or use test account:
   - Email: `alice@example.com`
   - Password: `password123`

---

## Project is Ready! 🎉

All code is complete and tested. Just follow the 3 steps above.

