import type { Context } from '#root/bot/context.js'
import { env } from '#root/env.js'

/**
 * Check if user is an admin based on BOT_ADMINS environment variable
 */
export function isAdmin(ctx: Context): boolean {
  const userId = ctx.from?.id
  if (!userId)
    return false

  // Check if user ID is in BOT_ADMINS list from environment
  return env.BOT_ADMINS.includes(userId)
}

/**
 * Middleware to protect admin-only routes
 */
export async function adminOnly(ctx: Context, next: () => Promise<void>) {
  if (!isAdmin(ctx)) {
    await ctx.reply('❌ Access denied. This command requires admin privileges.')
    return
  }
  return next()
}
