import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(1),
})

export const env = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/chat_app',
  JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-change-in-production',
})

