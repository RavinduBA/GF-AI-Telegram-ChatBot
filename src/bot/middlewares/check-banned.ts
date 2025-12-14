import type { Context } from '#root/bot/context.js'
import type { NextFunction } from 'grammy'
import { UserService } from '#root/services/user.service.js'
import { logger } from '#root/logger.js'

/**
 * Middleware to check if user is banned
 * Blocks banned users from using the bot
 */
export function checkBannedUser() {
  return async (ctx: Context, next: NextFunction) => {
    // Skip for channels and supergroups (admin features work in channels)
    if (ctx.chat?.type === 'channel' || ctx.chat?.type === 'supergroup') {
      return next()
    }

    // Skip if no user context
    if (!ctx.from) {
      return next()
    }

    try {
      // Check if user is banned
      const user = await UserService.findByTelegramId(ctx.from.id.toString())

      if (user?.isBanned) {
        // Log banned user attempt
        logger.warn({
          userId: ctx.from.id,
          username: ctx.from.username,
          bannedAt: user.bannedAt,
          bannedReason: user.bannedReason,
        }, 'Banned user attempted to use bot')

        // Send ban message
        await ctx.reply(
          '🚫 <b>Access Denied</b>\n\n'
          + 'Your account has been banned from using this bot.\n\n'
          + `<b>Reason:</b> ${user.bannedReason || 'No reason provided'}\n\n`
          + `<b>Banned on:</b> ${user.bannedAt?.toLocaleDateString() || 'Unknown'}\n\n`
          + '⚠️ <i>If you believe this is a mistake, please contact support.</i>',
          { parse_mode: 'HTML' },
        )

        // Stop processing this update
        return
      }

      // User is not banned, continue processing
      return next()
    }
    catch (error) {
      // Log error but allow request to continue (fail open)
      logger.error({ error, userId: ctx.from.id }, 'Error checking banned status')
      return next()
    }
  }
}
