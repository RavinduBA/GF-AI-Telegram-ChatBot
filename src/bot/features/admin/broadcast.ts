import type { Context } from '#root/bot/context.js'
import { adminChannelOnly, requireChannelAdmin } from '#root/bot/middlewares/admin.middleware.js'
import { db } from '#root/db/index.js'
import { subscriptionPlansTable, subscriptionsTable, usersTable } from '#root/db/schema.js'
import { and, eq, gt, inArray, not, or } from 'drizzle-orm'
import { Composer } from 'grammy'

const composer = new Composer<Context>()

// ONLY work in admin channel
const feature = composer.filter(ctx =>
  ctx.chat?.type === 'channel' || ctx.chat?.type === 'supergroup',
)

// ==================== BROADCAST TO ALL USERS ====================

feature.command('send', adminChannelOnly, requireChannelAdmin, async (ctx) => {
  // Handle both channel posts and regular messages
  const fullText = ctx.channelPost?.text || ctx.message?.text || ''
  const message = fullText.replace('/send', '').trim()

  if (!message) {
    await ctx.reply(
      '❌ <b>Invalid Usage</b>\n\n'
      + 'Please provide a message to broadcast.\n\n'
      + '<b>Usage:</b> <code>/send Your message here</code>',
      { parse_mode: 'HTML' },
    )
    return
  }

  // Get all active, non-banned users
  const users = await db
    .select({
      telegramId: usersTable.telegramId,
      firstName: usersTable.firstName,
    })
    .from(usersTable)
    .where(
      and(
        eq(usersTable.isBanned, false),
        eq(usersTable.isActive, true),
      ),
    )

  const successful: string[] = []
  const failed: string[] = []
  let count = 0

  const statusMessage = await ctx.reply(
    `📢 <b>Broadcasting...</b>\n\n`
    + `Progress: 0/${users.length}`,
    { parse_mode: 'HTML' },
  )

  for (const user of users) {
    try {
      await ctx.api.sendMessage(user.telegramId, message, { parse_mode: 'HTML' })
      successful.push(user.telegramId)
      count++

      // Update progress every 10 users
      if (count % 10 === 0) {
        await ctx.api.editMessageText(
          ctx.chat!.id,
          statusMessage.message_id,
          `📢 <b>Broadcasting...</b>\n\n`
          + `Progress: ${count}/${users.length}\n`
          + `✅ Sent: ${successful.length}\n`
          + `❌ Failed: ${failed.length}`,
          { parse_mode: 'HTML' },
        )
      }
    }
    catch (error) {
      failed.push(user.telegramId)
      count++
    }

    // Small delay to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 50))
  }

  await ctx.api.editMessageText(
    ctx.chat!.id,
    statusMessage.message_id,
    `📢 <b>Broadcast Complete</b>\n\n`
    + `✅ Sent: ${successful.length}\n`
    + `❌ Failed: ${failed.length}\n`
    + `📊 Total Users: ${users.length}`,
    { parse_mode: 'HTML' },
  )
})

// ==================== BROADCAST WITH PIN ====================

feature.command('sendpin', adminChannelOnly, requireChannelAdmin, async (ctx) => {
  // Handle both channel posts and regular messages
  const fullText = ctx.channelPost?.text || ctx.message?.text || ''
  const message = fullText.replace('/sendpin', '').trim()

  if (!message) {
    await ctx.reply(
      '❌ <b>Invalid Usage</b>\n\n'
      + 'Please provide a message to broadcast and pin.\n\n'
      + '<b>Usage:</b> <code>/sendpin Your message here</code>',
      { parse_mode: 'HTML' },
    )
    return
  }

  // Get all active, non-banned users
  const users = await db
    .select({
      telegramId: usersTable.telegramId,
      firstName: usersTable.firstName,
    })
    .from(usersTable)
    .where(
      and(
        eq(usersTable.isBanned, false),
        eq(usersTable.isActive, true),
      ),
    )

  const successful: string[] = []
  const failed: string[] = []
  let count = 0

  const statusMessage = await ctx.reply(
    `📌 <b>Broadcasting with Pin...</b>\n\n`
    + `Progress: 0/${users.length}`,
    { parse_mode: 'HTML' },
  )

  for (const user of users) {
    try {
      const sentMessage = await ctx.api.sendMessage(user.telegramId, message, { parse_mode: 'HTML' })
      await ctx.api.pinChatMessage(user.telegramId, sentMessage.message_id, { disable_notification: true })
      successful.push(user.telegramId)
      count++

      // Update progress every 10 users
      if (count % 10 === 0) {
        await ctx.api.editMessageText(
          ctx.chat!.id,
          statusMessage.message_id,
          `📌 <b>Broadcasting with Pin...</b>\n\n`
          + `Progress: ${count}/${users.length}\n`
          + `✅ Sent: ${successful.length}\n`
          + `❌ Failed: ${failed.length}`,
          { parse_mode: 'HTML' },
        )
      }
    }
    catch (error) {
      failed.push(user.telegramId)
      count++
    }

    // Small delay to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 50))
  }

  await ctx.api.editMessageText(
    ctx.chat!.id,
    statusMessage.message_id,
    `📌 <b>Broadcast with Pin Complete</b>\n\n`
    + `✅ Sent: ${successful.length}\n`
    + `❌ Failed: ${failed.length}\n`
    + `📊 Total Users: ${users.length}`,
    { parse_mode: 'HTML' },
  )
})

// ==================== BROADCAST TO PREMIUM USERS ONLY ====================

feature.command('sendp', adminChannelOnly, requireChannelAdmin, async (ctx) => {
  const fullText = ctx.channelPost?.text || ctx.message?.text || ''
  const message = fullText.replace('/sendp', '').trim()

  if (!message) {
    await ctx.reply(
      '❌ <b>Invalid Usage</b>\n\n'
      + 'Please provide a message to broadcast to premium users.\n\n'
      + '<b>Usage:</b> <code>/sendp Your message here</code>',
      { parse_mode: 'HTML' },
    )
    return
  }

  const now = new Date()

  // Get premium users (with active subscription)
  const premiumUsers = await db
    .select({
      telegramId: usersTable.telegramId,
      firstName: usersTable.firstName,
    })
    .from(usersTable)
    .innerJoin(subscriptionsTable, eq(subscriptionsTable.userId, usersTable.id))
    .innerJoin(subscriptionPlansTable, eq(subscriptionsTable.planId, subscriptionPlansTable.id))
    .where(
      and(
        eq(usersTable.isBanned, false),
        eq(usersTable.isActive, true),
        eq(subscriptionsTable.isActive, true),
        gt(subscriptionsTable.expiresAt, now),
        or(
          eq(subscriptionPlansTable.planType, 'premium'),
          eq(subscriptionPlansTable.planType, 'premium_plus'),
        ),
      ),
    )

  const successful: string[] = []
  const failed: string[] = []
  let count = 0

  const statusMessage = await ctx.reply(
    `💎 <b>Broadcasting to Premium Users...</b>\n\n`
    + `Progress: 0/${premiumUsers.length}`,
    { parse_mode: 'HTML' },
  )

  for (const user of premiumUsers) {
    try {
      await ctx.api.sendMessage(user.telegramId, message, { parse_mode: 'HTML' })
      successful.push(user.telegramId)
      count++

      // Update progress every 10 users
      if (count % 10 === 0) {
        await ctx.api.editMessageText(
          ctx.chat!.id,
          statusMessage.message_id,
          `💎 <b>Broadcasting to Premium Users...</b>\n\n`
          + `Progress: ${count}/${premiumUsers.length}\n`
          + `✅ Sent: ${successful.length}\n`
          + `❌ Failed: ${failed.length}`,
          { parse_mode: 'HTML' },
        )
      }
    }
    catch (error) {
      failed.push(user.telegramId)
      count++
    }

    // Small delay to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 50))
  }

  await ctx.api.editMessageText(
    ctx.chat!.id,
    statusMessage.message_id,
    `💎 <b>Premium Broadcast Complete</b>\n\n`
    + `✅ Sent: ${successful.length}\n`
    + `❌ Failed: ${failed.length}\n`
    + `📊 Total Premium Users: ${premiumUsers.length}`,
    { parse_mode: 'HTML' },
  )
})

// ==================== BROADCAST TO NON-PREMIUM USERS ====================

feature.command('sendnp', adminChannelOnly, requireChannelAdmin, async (ctx) => {
  const fullText = ctx.channelPost?.text || ctx.message?.text || ''
  const message = fullText.replace('/sendnp', '').trim()

  if (!message) {
    await ctx.reply(
      '❌ <b>Invalid Usage</b>\n\n'
      + 'Please provide a message to broadcast to non-premium users.\n\n'
      + '<b>Usage:</b> <code>/sendnp Your message here</code>',
      { parse_mode: 'HTML' },
    )
    return
  }

  const now = new Date()

  // First, get all premium user IDs
  const premiumUserIds = await db
    .select({ userId: subscriptionsTable.userId })
    .from(subscriptionsTable)
    .innerJoin(subscriptionPlansTable, eq(subscriptionsTable.planId, subscriptionPlansTable.id))
    .where(
      and(
        eq(subscriptionsTable.isActive, true),
        gt(subscriptionsTable.expiresAt, now),
        or(
          eq(subscriptionPlansTable.planType, 'premium'),
          eq(subscriptionPlansTable.planType, 'premium_plus'),
        ),
      ),
    )

  const premiumIds = premiumUserIds.map(u => u.userId)

  // Then get all non-premium, active, non-banned users
  const whereConditions = [
    eq(usersTable.isBanned, false),
    eq(usersTable.isActive, true),
  ]

  // Exclude premium users if there are any
  if (premiumIds.length > 0) {
    whereConditions.push(not(inArray(usersTable.id, premiumIds)))
  }

  const nonPremiumUsers = await db
    .select({
      telegramId: usersTable.telegramId,
      firstName: usersTable.firstName,
    })
    .from(usersTable)
    .where(and(...whereConditions))

  const successful: string[] = []
  const failed: string[] = []
  let count = 0

  const statusMessage = await ctx.reply(
    `🆓 <b>Broadcasting to Non-Premium Users...</b>\n\n`
    + `Progress: 0/${nonPremiumUsers.length}`,
    { parse_mode: 'HTML' },
  )

  for (const user of nonPremiumUsers) {
    try {
      await ctx.api.sendMessage(user.telegramId, message, { parse_mode: 'HTML' })
      successful.push(user.telegramId)
      count++

      // Update progress every 10 users
      if (count % 10 === 0) {
        await ctx.api.editMessageText(
          ctx.chat!.id,
          statusMessage.message_id,
          `🆓 <b>Broadcasting to Non-Premium Users...</b>\n\n`
          + `Progress: ${count}/${nonPremiumUsers.length}\n`
          + `✅ Sent: ${successful.length}\n`
          + `❌ Failed: ${failed.length}`,
          { parse_mode: 'HTML' },
        )
      }
    }
    catch (error) {
      failed.push(user.telegramId)
      count++
    }

    // Small delay to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 50))
  }

  await ctx.api.editMessageText(
    ctx.chat!.id,
    statusMessage.message_id,
    `🆓 <b>Non-Premium Broadcast Complete</b>\n\n`
    + `✅ Sent: ${successful.length}\n`
    + `❌ Failed: ${failed.length}\n`
    + `📊 Total Non-Premium Users: ${nonPremiumUsers.length}`,
    { parse_mode: 'HTML' },
  )
})

// ==================== BROADCAST TO SPECIFIC USERS ====================

feature.command('sendmu', adminChannelOnly, requireChannelAdmin, async (ctx) => {
  const fullText = ctx.channelPost?.text || ctx.message?.text || ''
  const text = fullText.replace('/sendmu', '').trim()

  if (!text) {
    await ctx.reply(
      '❌ <b>Invalid Usage</b>\n\n'
      + 'Please provide Telegram IDs and message.\n\n'
      + '<b>Usage:</b> <code>/sendmu telegramid1,telegramid2,... Your message here</code>\n\n'
      + '<b>Example:</b> <code>/sendmu 123456789,987654321 Hello everyone!</code>',
      { parse_mode: 'HTML' },
    )
    return
  }

  // Split by first space to separate IDs from message
  const firstSpaceIndex = text.indexOf(' ')
  if (firstSpaceIndex === -1) {
    await ctx.reply(
      '❌ <b>Invalid Format</b>\n\n'
      + 'Please provide both Telegram IDs and a message.\n\n'
      + '<b>Example:</b> <code>/sendmu 123456789,987654321 Hello everyone!</code>',
      { parse_mode: 'HTML' },
    )
    return
  }

  const idsStr = text.substring(0, firstSpaceIndex)
  const message = text.substring(firstSpaceIndex + 1).trim()

  if (!message) {
    await ctx.reply(
      '❌ <b>Invalid Format</b>\n\n'
      + 'Message cannot be empty.\n\n'
      + '<b>Example:</b> <code>/sendmu 123456789,987654321 Hello everyone!</code>',
      { parse_mode: 'HTML' },
    )
    return
  }

  // Parse Telegram IDs
  const telegramIds = idsStr.split(',').map(id => id.trim()).filter(id => id.length > 0)

  if (telegramIds.length === 0) {
    await ctx.reply(
      '❌ <b>Invalid Telegram IDs</b>\n\n'
      + 'Please provide valid Telegram IDs.\n\n'
      + '<b>Example:</b> <code>/sendmu 123456789,987654321 Hello everyone!</code>',
      { parse_mode: 'HTML' },
    )
    return
  }

  // Get users from database
  const users = await db
    .select({
      telegramId: usersTable.telegramId,
      firstName: usersTable.firstName,
    })
    .from(usersTable)
    .where(
      and(
        inArray(usersTable.telegramId, telegramIds),
        eq(usersTable.isBanned, false),
        eq(usersTable.isActive, true),
      ),
    )

  const successful: string[] = []
  const failed: string[] = []
  const notFoundCount = telegramIds.length - users.length
  let count = 0

  const statusMessage = await ctx.reply(
    `👤 <b>Broadcasting to Multiple Users...</b>\n\n`
    + `Progress: 0/${users.length}`,
    { parse_mode: 'HTML' },
  )

  for (const user of users) {
    try {
      await ctx.api.sendMessage(user.telegramId, message, { parse_mode: 'HTML' })
      successful.push(user.telegramId)
      count++

      // Update progress every 5 users (since there are typically fewer)
      if (count % 5 === 0) {
        await ctx.api.editMessageText(
          ctx.chat!.id,
          statusMessage.message_id,
          `👤 <b>Broadcasting to Multiple Users...</b>\n\n`
          + `Progress: ${count}/${users.length}\n`
          + `✅ Sent: ${successful.length}\n`
          + `❌ Failed: ${failed.length}`,
          { parse_mode: 'HTML' },
        )
      }
    }
    catch (error) {
      failed.push(user.telegramId)
      count++
    }

    // Small delay to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 50))
  }

  await ctx.api.editMessageText(
    ctx.chat!.id,
    statusMessage.message_id,
    `👤 <b>Multi-User Broadcast Complete</b>\n\n`
    + `✅ Sent: ${successful.length}\n`
    + `❌ Failed: ${failed.length}\n`
    + `❓ Not Found: ${notFoundCount}\n`
    + `📊 Requested: ${telegramIds.length}`,
    { parse_mode: 'HTML' },
  )
})

export { composer as adminBroadcastFeature }
