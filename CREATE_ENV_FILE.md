# ⚠️ IMPORTANT: Create .env File

The project needs a `.env` file to run. 

## Create the file manually:

1. In the root directory (`D:\tasks\chat-app`), create a new file named `.env` (no extension)
2. Add this content:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/chat_app?schema=public"
JWT_SECRET="dev-secret-change-in-production"
```

3. **Replace the connection string** with your actual PostgreSQL credentials:
   - Replace `user` with your PostgreSQL username
   - Replace `password` with your PostgreSQL password
   - Replace `localhost:5432` if your database is on a different host/port
   - Make sure the database `chat_app` exists (or change the name)

## Example:
```env
DATABASE_URL="postgresql://postgres:mypassword@localhost:5432/chat_app?schema=public"
JWT_SECRET="my-super-secret-key-12345"
```

## After creating .env:

Run:
```bash
npm run dev
```

The server should start successfully!

