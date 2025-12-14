import type { Context } from '#root/bot/context.js'
import { adminChannelOnly, requireChannelAdmin } from '#root/bot/middlewares/admin.middleware.js'
import { UserService } from '#root/services/user.service.js'
import { Composer, InlineKeyboard } from 'grammy'
import {
  getConfirmationButtons,
  getPaginationButtons,
  getUserActionButtons,
  userManagementMenu,
} from './keyboards.js'

const composer = new Composer<Context>()

// ONLY work in admin channel (not private chat)
const feature = composer.filter(ctx => 
  ctx.chat?.type === 'channel' || ctx.chat?.type === 'supergroup'
)

// Debug middleware to see if updates reach this feature
feature.use(async (ctx, next) => {
  console.log('🟢 ADMIN USERS FEATURE RECEIVED UPDATE!')
  if (ctx.channelPost?.text) {
    console.log('Channel post text:', ctx.channelPost.text)
    console.log('Session:', JSON.stringify(ctx.session, null, 2))
  }
  return next()
})

// ==================== USER MANAGEMENT MENU ====================

feature.callbackQuery('admin:users', requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()
  await ctx.editMessageText(
    '👥 <b>User Management</b>\n\nManage bot users:',
    {
      parse_mode: 'HTML',
      reply_markup: userManagementMenu,
    },
  )
})

// ==================== LIST ALL USERS (PAGINATED) ====================

feature.callbackQuery(/^admin:users:list(?::(\d+))?$/, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const page = Number.parseInt(ctx.match[1] || '1')
  const pageSize = 10
  const offset = (page - 1) * pageSize

  try {
    const { users, total } = await UserService.getAllUsers(offset, pageSize)
    const totalPages = Math.ceil(total / pageSize)

    let text = `👥 <b>All Users</b>\n\n`
    text += `📊 Total: <b>${total}</b> users\n`
    text += `📄 Page: <b>${page}/${totalPages}</b>\n\n`

    if (users.length === 0) {
      text += '❌ No users found.\n'
    }
    else {
      text += '<i>Click "View Details" button below to see full user profile.</i>\n\n'

      for (const user of users) {
        const statusEmoji = user.isBanned ? '🚫' : user.isActive ? '✅' : '⭕'
        const name = user.firstName || user.username || 'Unknown'

        text += `${statusEmoji} <b>${name}</b>\n`
        text += `   ID: <code>${user.telegramId}</code>\n`
        text += `   Username: ${user.username ? `@${user.username}` : 'N/A'}\n`
        text += `   Joined: ${user.createdAt.toLocaleDateString()}\n`

        if (user.isBanned) {
          text += `   ⚠️ <i>Banned: ${user.bannedReason}</i>\n`
        }

        text += '\n'
      }
    }

    const keyboard = getPaginationButtons(page, totalPages, 'admin:users:list')

    // Add user detail buttons (max 8 per page to avoid too many buttons)
    if (users.length > 0) {
      const displayUsers = users.slice(0, 8) // Show max 8 user buttons
      for (const user of displayUsers) {
        const name = (user.firstName || user.username || 'Unknown').slice(0, 25)
        keyboard.row().text(`👤 ${name}`, `admin:user:${user.telegramId}`)
      }
    }

    keyboard.row().text('🔙 Back', 'admin:users')

    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      reply_markup: keyboard,
      link_preview_options: { is_disabled: true },
    })
  }
  catch (error) {
    console.error('Error fetching users:', error)
    await ctx.editMessageText(
      '❌ Error fetching users. Please try again.',
      { reply_markup: new InlineKeyboard().text('🔙 Back', 'admin:users') },
    )
  }
})

// ==================== VIEW USER DETAILS ====================

feature.callbackQuery(/^admin:user:(\d+)$/, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()
  const telegramId = ctx.match[1]

  try {
    const userDetails = await UserService.getUserDetails(telegramId)

    if (!userDetails) {
      await ctx.reply('❌ User not found.')
      return
    }

    let text = `👤 <b>User Details</b>\n\n`
    text += `<b>Basic Info:</b>\n`
    text += `Name: ${userDetails.firstName || 'N/A'} ${userDetails.lastName || ''}\n`
    text += `Username: ${userDetails.username ? `@${userDetails.username}` : 'N/A'}\n`
    text += `Telegram ID: <code>${userDetails.telegramId}</code>\n`
    text += `Nickname: ${userDetails.nickname || 'N/A'}\n`
    text += `Language: ${userDetails.languageCode}\n\n`

    text += `<b>Status:</b>\n`
    text += `Active: ${userDetails.isActive ? '✅' : '❌'}\n`
    text += `Banned: ${userDetails.isBanned ? '🚫 Yes' : '✅ No'}\n`
    if (userDetails.isBanned) {
      text += `Banned At: ${userDetails.bannedAt?.toLocaleString()}\n`
      text += `Reason: ${userDetails.bannedReason}\n`
    }
    text += `Onboarding: ${userDetails.onboardingCompleted ? '✅' : '❌'}\n\n`

    text += `<b>Activity:</b>\n`
    text += `Joined: ${userDetails.createdAt.toLocaleString()}\n`
    text += `Last Active: ${userDetails.lastActiveAt.toLocaleString()}\n\n`

    if (userDetails.messageCredits) {
      text += `<b>Credits:</b>\n`
      text += `Total: ${userDetails.messageCredits.creditsRemaining}\n`
      text += `Weekly: ${userDetails.messageCredits.weeklyCreditsRemaining}\n\n`
    }

    if (userDetails.activityStats) {
      text += `<b>Stats:</b>\n`
      text += `Dialogues: ${userDetails.activityStats.dialoguesStarted}\n`
      text += `Messages Sent: ${userDetails.activityStats.messagesSent}\n`
      text += `Photos Received: ${userDetails.activityStats.uniquePhotosReceived}\n`
      text += `Videos Received: ${userDetails.activityStats.uniqueVideosReceived}\n\n`
    }

    const keyboard = getUserActionButtons(userDetails.telegramId.toString(), userDetails.isBanned)

    await ctx.reply(text, {
      parse_mode: 'HTML',
      reply_markup: keyboard,
    })
  }
  catch (error) {
    console.error('Error fetching user details:', error)
    await ctx.reply('❌ Error fetching user details.')
  }
})

// ==================== BAN USER ====================

feature.callbackQuery(/^admin:users:ban:(\d+)$/, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const userId = ctx.match[1]

  // Ask for ban reason
  await ctx.editMessageText(
    '🚫 <b>Ban User</b>\n\n'
    + 'Please reply with the reason for banning this user.\n'
    + 'Send /cancel to cancel.',
    { parse_mode: 'HTML' },
  )

  // Store user ID in session for next message
  ctx.session.pendingBan = userId
})

// Handle ban reason input
feature.on('channel_post:text', requireChannelAdmin, async (ctx, next) => {
  console.log('🔴 BAN HANDLER CALLED!')
  console.log('Session:', JSON.stringify(ctx.session, null, 2))
  console.log('Text received:', ctx.channelPost.text)
  
  if (ctx.session.pendingBan) {
    const telegramId = ctx.session.pendingBan
    const reason = ctx.channelPost.text

    if (reason === '/cancel') {
      delete ctx.session.pendingBan
      await ctx.reply('❌ Ban cancelled.')
      return
    }

    try {
      await UserService.banUser(telegramId, reason)
      delete ctx.session.pendingBan

      await ctx.reply(
        `✅ User <code>${telegramId}</code> has been banned.\n\n`
        + `Reason: ${reason}`,
        {
          parse_mode: 'HTML',
          reply_markup: new InlineKeyboard().text('👥 Back to Users', 'admin:users'),
        },
      )
    }
    catch (error) {
      console.error('Error banning user:', error)
      await ctx.reply('❌ Error banning user. Please try again.')
    }

    return
  }

  return next()
})

// ==================== UNBAN USER ====================

feature.callbackQuery(/^admin:users:unban:(\d+)$/, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const telegramId = ctx.match[1]

  try {
    await UserService.unbanUser(telegramId)

    await ctx.editMessageText(
      `✅ User <code>${telegramId}</code> has been unbanned.`,
      {
        parse_mode: 'HTML',
        reply_markup: new InlineKeyboard().text('👥 Back to Users', 'admin:users'),
      },
    )
  }
  catch (error) {
    console.error('Error unbanning user:', error)
    await ctx.editMessageText('❌ Error unbanning user. Please try again.')
  }
})

// ==================== USER STATS ====================

feature.callbackQuery('admin:users:stats', requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  try {
    const stats = await UserService.getAllUserStats()

    const text = `📊 <b>User Statistics</b>\n\n`
      + `👥 <b>Total Users:</b> ${stats.total}\n\n`
      + `<b>Activity:</b>\n`
      + `📈 Active (7 days): ${stats.activeWeek}\n`
      + `📅 Active (30 days): ${stats.activeMonth}\n`
      + `🆕 New (today): ${stats.newToday}\n\n`
      + `<b>Status:</b>\n`
      + `🚫 Banned: ${stats.banned}\n`
      + `💎 Premium: ${stats.premium}\n\n`
      + `<i>Last updated: ${new Date().toLocaleString()}</i>`

    const keyboard = new InlineKeyboard()
      .text('🔄 Refresh', 'admin:users:stats')
      .text('🔙 Back', 'admin:users')

    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      reply_markup: keyboard,
    })
  }
  catch (error) {
    console.error('Error fetching user stats:', error)
    await ctx.editMessageText('❌ Error fetching user stats. Please try again.')
  }
})

// ==================== ACTIVE USERS (LAST 10 MINUTES) ====================

feature.callbackQuery('admin:users:active', requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  try {
    const { users, count, timeRange } = await UserService.getRecentActiveUsers(10)

    let text = `🟢 <b>Active Users (Last ${timeRange} minutes)</b>\n\n`
    text += `📊 Total: <b>${count}</b> active users\n\n`

    if (count === 0) {
      text += '❌ No users active in the last 10 minutes.\n'
    } else {
      text += '<b>Recent Activity:</b>\n\n'

      for (const user of users.slice(0, 20)) { // Show max 20
        const name = user.firstName || user.username || 'Unknown'
        const minutesAgo = Math.floor((Date.now() - user.lastActiveAt.getTime()) / 60000)
        
        text += `👤 <b>${name}</b>\n`
        if (user.username) {
          text += `   @${user.username}\n`
        }
        text += `   ID: <code>${user.telegramId}</code>\n`
        text += `   Last active: ${minutesAgo === 0 ? 'Just now' : `${minutesAgo}m ago`}\n\n`
      }

      if (count > 20) {
        text += `<i>+ ${count - 20} more users...</i>\n`
      }
    }

    text += `\n<i>Updated: ${new Date().toLocaleTimeString()}</i>`

    const keyboard = new InlineKeyboard()
      .text('🔄 Refresh', 'admin:users:active')
      .text('🔙 Back', 'admin:users')

    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      reply_markup: keyboard,
    })
  } catch (error) {
    console.error('Error fetching active users:', error)
    await ctx.editMessageText('❌ Error fetching active users.')
  }
})

// ==================== BANNED USERS ====================

feature.callbackQuery(/^admin:users:banned(?::(\d+))?$/, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const page = Number.parseInt(ctx.match[1] || '1')
  const pageSize = 10
  const offset = (page - 1) * pageSize

  try {
    const { users, total } = await UserService.getBannedUsers(offset, pageSize)
    const totalPages = Math.ceil(total / pageSize)

    let text = `🚫 <b>Banned Users</b>\n\n`
    text += `Total: <b>${total}</b> banned users\n`
    text += `Page: <b>${page}/${totalPages}</b>\n\n`

    if (users.length === 0) {
      text += '✅ No banned users.\n'
    }
    else {
      for (const user of users) {
        const name = user.firstName || user.username || 'Unknown'

        text += `🚫 <b>${name}</b>\n`
        text += `   ID: <code>${user.telegramId}</code>\n`
        text += `   Banned: ${user.bannedAt?.toLocaleDateString()}\n`
        text += `   Reason: ${user.bannedReason}\n`
        text += `   Action: /user_${user.telegramId}\n\n`
      }
    }

    const keyboard = getPaginationButtons(page, totalPages, 'admin:users:banned')
    keyboard.row().text('🔙 Back', 'admin:users')

    await ctx.editMessageText(text, {
      parse_mode: 'HTML',
      reply_markup: keyboard,
    })
  }
  catch (error) {
    console.error('Error fetching banned users:', error)
    await ctx.editMessageText('❌ Error fetching banned users. Please try again.')
  }
})

// ==================== BROADCAST MESSAGE ====================
// NOTE: Old broadcast system removed - now handled by broadcast.ts with /send, /sendp, /sendnp commands

// Redirect broadcast button to new command info
feature.callbackQuery('admin:users:broadcast', requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  await ctx.editMessageText(
    '📢 <b>Broadcast Commands</b>\n\n'
    + 'Use the following commands to broadcast:\n\n'
    + '• <code>/send message</code> - All users\n'
    + '• <code>/sendpin message</code> - All users (pinned)\n'
    + '• <code>/sendp message</code> - Premium only\n'
    + '• <code>/sendnp message</code> - Non-premium only\n'
    + '• <code>/sendmu id1,id2 message</code> - Specific users\n\n'
    + '<b>Example:</b>\n'
    + '<code>/send 🎉 Hello everyone!</code>',
    {
      parse_mode: 'HTML',
      reply_markup: new InlineKeyboard().text('🔙 Back', 'admin:users'),
    },
  )
})

// ==================== SEARCH USERS ====================

feature.callbackQuery('admin:users:search', requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  await ctx.editMessageText(
    '🔍 <b>Search Users</b>\n\n'
    + '<b>How to search:</b>\n'
    + 'Send a message in this format:\n'
    + '<code>/search [query]</code>\n\n'
    + '<b>Examples:</b>\n'
    + '• <code>/search Ravindu</code> - search by name\n'
    + '• <code>/search @username</code> - search by username\n'
    + '• <code>/search 7650659935</code> - search by ID\n\n'
    + '<i>The search command only works in this admin channel.</i>',
    { 
      parse_mode: 'HTML',
      reply_markup: new InlineKeyboard().text('🔙 Back', 'admin:users'),
    },
  )
})

// Handle search command - channel-compatible (no session needed)
feature.on('channel_post:text', requireChannelAdmin, async (ctx, next) => {
  const text = ctx.channelPost.text

  // Only handle /search commands
  if (!text.startsWith('/search')) {
    return next()
  }

  const query = text.replace('/search', '').trim()

  if (!query) {
    await ctx.reply(
      '❌ <b>Invalid search</b>\n\n'
      + 'Please provide a search query.\n\n'
      + '<b>Usage:</b> <code>/search [query]</code>\n'
      + '<b>Example:</b> <code>/search Ravindu</code>',
      { parse_mode: 'HTML' },
    )
    return
  }

  try {
    const users = await UserService.searchUsers(query)

    let text = `🔍 <b>Search Results</b>\n\nQuery: "${query}"\n\n`

    if (users.length === 0) {
      text += '❌ No users found.\n'
    }
    else {
      text += `Found <b>${users.length}</b> user(s):\n\n`

      // Create clickable buttons for found users (max 8)
      const keyboard = new InlineKeyboard()
      const displayUsers = users.slice(0, 8)

      for (const user of displayUsers) {
        const statusEmoji = user.isBanned ? '🚫' : '✅'
        const name = user.firstName || user.username || 'Unknown'

        text += `${statusEmoji} <b>${name}</b>\n`
        text += `   ID: <code>${user.telegramId}</code>\n`
        text += `   Username: ${user.username ? `@${user.username}` : 'N/A'}\n\n`

        // Add clickable button for each user
        keyboard.row().text(`👤 ${name}`, `admin:user:${user.telegramId}`)
      }

      if (users.length > 8) {
        text += `<i>...and ${users.length - 8} more. Refine your search for better results.</i>\n\n`
      }

      keyboard.row().text('🔙 Back to Users', 'admin:users')

      await ctx.reply(text, {
        parse_mode: 'HTML',
        reply_markup: keyboard,
      })
      return
    }

    await ctx.reply(text, {
      parse_mode: 'HTML',
      reply_markup: new InlineKeyboard().text('🔙 Back', 'admin:users'),
    })
  }
  catch (error) {
    console.error('Error searching users:', error)
    await ctx.reply('❌ Error searching users. Please try again.')
  }
})

export { composer as adminUsersFeature }
