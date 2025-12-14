import process from 'node:process'
import { z } from 'zod'
import 'dotenv/config'

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  BOT_TOKEN: z.string().min(1),
  BOT_MODE: z.enum(['polling', 'webhook']),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']),
  DEBUG: z.string().transform(val => val === 'true'),
  BOT_WEBHOOK: z.string().url(),
  BOT_WEBHOOK_SECRET: z.string().min(1),
  SERVER_HOST: z.string(),
  SERVER_PORT: z.string().transform(Number),
  BOT_ADMINS: z.string().transform(val => JSON.parse(val)).pipe(z.array(z.number())),
  // Admin Channel Configuration
  ADMIN_CHANNEL_ID: z.string().transform(val => Number.parseInt(val)),
  // AI Configuration (ZenMux/Grok only)
  ZENMUX_API_KEY: z.string().min(1),
  AI_MODEL: z.string().default('x-ai/grok-4.1-fast'),
})

export const env = envSchema.parse(process.env)
