import type { Context } from '#root/bot/context.js'
import { isAdmin } from '#root/bot/filters/is-admin.js'
import { setCommandsHandler } from '#root/bot/handlers/commands/setcommands.js'
import { logHandle } from '#root/bot/helpers/logging.js'
import { adminChannelOnly, requireChannelAdmin } from '#root/bot/middlewares/admin.middleware.js'
import { chatAction } from '@grammyjs/auto-chat-action'
import { Composer } from 'grammy'
import { adminMainMenu } from './admin/keyboards.js'

const composer = new Composer<Context>()

const privateFeature = composer.chatType('private')
const channelFeature = composer.filter(ctx => ctx.chat?.type === 'channel' || ctx.chat?.type === 'supergroup')

// Keep existing setcommands for private chats
privateFeature.command(
  'setcommands',
  isAdmin,
  logHandle('command-setcommands'),
  chatAction('typing'),
  setCommandsHandler,
)

// Admin command - only works in admin channel
channelFeature.command('admin', adminChannelOnly, requireChannelAdmin, async (ctx) => {
  const adminName = ctx.from?.first_name || 'Admin'

  await ctx.reply(
    `🔧 <b>Admin Control Panel</b>\n\n`
    + `Welcome, ${adminName}!\n\n`
    + `Select a feature to manage:`,
    {
      parse_mode: 'HTML',
      reply_markup: adminMainMenu,
    },
  )
})

// Admin main menu callback
channelFeature.callbackQuery('admin:main', adminChannelOnly, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const adminName = ctx.from?.first_name || 'Admin'

  await ctx.editMessageText(
    `🔧 <b>Admin Control Panel</b>\n\n`
    + `Welcome, ${adminName}!\n\n`
    + `Select a feature to manage:`,
    {
      parse_mode: 'HTML',
      reply_markup: adminMainMenu,
    },
  )
})

export { composer as adminFeature }
