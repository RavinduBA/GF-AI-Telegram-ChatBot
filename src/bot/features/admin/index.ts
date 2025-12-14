import type { Context } from '#root/bot/context.js'
import { adminMainMenu } from '#root/bot/keyboards/admin.js'
import { adminChannelOnly, requireChannelAdmin } from '#root/bot/middlewares/admin.middleware.js'
import { Composer } from 'grammy'

const composer = new Composer<Context>()

// ONLY work in admin channel
const feature = composer.filter(ctx => 
  ctx.chat?.type === 'channel' || ctx.chat?.type === 'supergroup'
)

// ==================== ADMIN COMMAND (CHANNEL ONLY) ====================

feature.command('admin', adminChannelOnly, requireChannelAdmin, async (ctx) => {
  const adminName = ctx.from?.first_name || 'Admin'

  await ctx.reply(
    `🔧 <b>Admin Panel</b>\n\n`
    + `Welcome, <b>${adminName}</b>!\n\n`
    + `You have access to the following admin features:\n\n`
    + `👥 <b>User Management</b> - Manage users, ban/unban, view stats\n`
    + `🎭 <b>Scenario Management</b> - Create, edit, delete scenarios\n`
    + `📊 <b>Analytics</b> - View bot statistics and insights\n`
    + `⚙️ <b>System</b> - Monitor system health and API usage\n\n`
    + `Choose an option below:`,
    {
      parse_mode: 'HTML',
      reply_markup: adminMainMenu,
    },
  )
})

// ==================== ADMIN MAIN MENU ====================

feature.callbackQuery('admin:main', requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const adminName = ctx.from?.first_name || 'Admin'

  await ctx.editMessageText(
    `🔧 <b>Admin Panel</b>\n\n`
    + `Welcome, <b>${adminName}</b>!\n\n`
    + `You have access to the following admin features:\n\n`
    + `👥 <b>User Management</b> - Manage users, ban/unban, view stats\n`
    + `🎭 <b>Scenario Management</b> - Create, edit, delete scenarios\n`
    + `📊 <b>Analytics</b> - View bot statistics and insights\n`
    + `⚙️ <b>System</b> - Monitor system health and API usage\n\n`
    + `Choose an option below:`,
    {
      parse_mode: 'HTML',
      reply_markup: adminMainMenu,
    },
  )
})

// ==================== PLACEHOLDER FEATURES ====================

// Scenario management is handled in admin/scenarios.ts

feature.callbackQuery('admin:analytics', requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()
  await ctx.editMessageText(
    '📊 <b>Analytics</b>\n\n'
    + '🚧 Coming soon!\n\n'
    + 'This feature will show detailed bot analytics and insights.',
    {
      parse_mode: 'HTML',
      reply_markup: { inline_keyboard: [[{ text: '🔙 Back', callback_data: 'admin:main' }]] },
    },
  )
})

feature.callbackQuery('admin:system', requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()
  await ctx.editMessageText(
    '⚙️ <b>System Management</b>\n\n'
    + '🚧 Coming soon!\n\n'
    + 'This feature will show system health, API usage, and logs.',
    {
      parse_mode: 'HTML',
      reply_markup: { inline_keyboard: [[{ text: '🔙 Back', callback_data: 'admin:main' }]] },
    },
  )
})

// Handle noop callback (pagination current page indicator)
feature.callbackQuery('noop', async (ctx) => {
  await ctx.answerCallbackQuery()
})

export { composer as adminFeature }
