import type { Context } from '#root/bot/context.js'
import type { NextFunction } from 'grammy'
import { env } from '#root/env.js'

/**
 * Check if the current chat is the admin channel
 */
export function isAdminChannel(ctx: Context): boolean {
  return ctx.chat?.id === env.ADMIN_CHANNEL_ID
}

/**
 * Check if user is an admin (in BOT_ADMINS list)
 */
export function isAdmin(ctx: Context): boolean {
  const userId = ctx.from?.id
  if (!userId)
    return false
  return env.BOT_ADMINS.includes(userId)
}

/**
 * Check if user is a channel administrator
 */
export async function isChannelAdmin(ctx: Context): Promise<boolean> {
  if (!ctx.from?.id || !ctx.chat?.id)
    return false

  try {
    const member = await ctx.getChatMember(ctx.from.id)
    return ['creator', 'administrator'].includes(member.status)
  }
  catch {
    return false
  }
}

/**
 * Middleware: Only allow admin channel messages
 */
export async function adminChannelOnly(ctx: Context, next: NextFunction) {
  if (!isAdminChannel(ctx)) {
    return // Silently ignore messages from other chats
  }
  return next()
}

/**
 * Middleware: Require channel admin privileges
 */
export async function requireChannelAdmin(ctx: Context, next: NextFunction) {
  console.log('🔵 requireChannelAdmin middleware called')
  
  if (!isAdminChannel(ctx)) {
    console.log('❌ Not admin channel, ignoring')
    return // Not admin channel, ignore
  }

  console.log('✅ Is admin channel')

  // Check if message has user info (not anonymous)
  if (!ctx.from?.id) {
    console.log('❌ No from.id (anonymous)')
    await ctx.reply(
      '❌ Access denied. This command requires admin privileges.\n\n'
      + '💡 Tip: Make sure you are not sending messages anonymously.\n'
      + 'Go to channel settings → Administrators → Your name → Turn OFF "Remain Anonymous"',
    )
    return
  }

  console.log('✅ Has from.id:', ctx.from.id)

  const isAdminUser = isAdmin(ctx)
  const hasChannelRole = await isChannelAdmin(ctx)

  console.log('✅ isAdminUser:', isAdminUser, 'hasChannelRole:', hasChannelRole)

  if (!isAdminUser || !hasChannelRole) {
    console.log('❌ Not authorized')
    await ctx.reply(
      `❌ Access denied. You must be a channel administrator to use this feature.\n\n`
      + `Your User ID: ${ctx.from.id}\n`
      + `Is in BOT_ADMINS: ${isAdminUser ? '✅ Yes' : '❌ No'}\n`
      + `Is Channel Admin: ${hasChannelRole ? '✅ Yes' : '❌ No'}`,
    )
    return
  }

  console.log('✅ Calling next()')
  return next()
}
