import type { Context } from '#root/bot/context.js'
import { adminChannelOnly, requireChannelAdmin } from '#root/bot/middlewares/admin.middleware.js'
import { ScenarioService } from '#root/services/scenario.service.js'
import { Composer, InlineKeyboard } from 'grammy'

const composer = new Composer<Context>()

// Channel-only filter for admin features
const feature = composer.chatType('channel').filter(ctx => ctx.chat.id === Number(process.env.ADMIN_CHANNEL_ID))

// ==================== SCENARIO MANAGEMENT MAIN MENU ====================

feature.callbackQuery('admin:scenarios', requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const stats = await ScenarioService.getScenarioStats()

  const text = `🎭 <b>Scenario Management</b>\n\n`
    + `📊 <b>Statistics:</b>\n`
    + `Total: ${stats.total} scenarios\n`
    + `✅ Active: ${stats.active}\n`
    + `❌ Inactive: ${stats.inactive}\n`
    + `💎 Premium: ${stats.premium}\n`
    + `🆓 Free: ${stats.free}\n\n`
    + `Choose an action:`

  const keyboard = new InlineKeyboard()
    .text('📋 List All', 'admin:scenarios:list').row()
    .text('➕ Create New', 'admin:scenarios:create').row()
    .text('🔙 Back', 'admin:main')

  await ctx.editMessageText(text, {
    parse_mode: 'HTML',
    reply_markup: keyboard,
  })
})

// ==================== LIST SCENARIOS ====================

feature.callbackQuery(/^admin:scenarios:list(?::(\d+))?$/, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const page = Number.parseInt(ctx.match[1] || '1')
  const PAGE_SIZE = 5

  const scenarios = await ScenarioService.getAllScenariosAdmin()
  const totalPages = Math.ceil(scenarios.length / PAGE_SIZE)
  const start = (page - 1) * PAGE_SIZE
  const paginatedScenarios = scenarios.slice(start, start + PAGE_SIZE)

  let text = `🎭 <b>All Scenarios</b>\n\n`
    + `📊 Total: <b>${scenarios.length}</b> scenarios\n`
    + `📄 Page: <b>${page}/${totalPages}</b>\n\n`

  const keyboard = new InlineKeyboard()

  if (paginatedScenarios.length === 0) {
    text += `❌ No scenarios found.\n`
  }
  else {
    for (const scenario of paginatedScenarios) {
      const statusEmoji = scenario.isActive ? '✅' : '❌'
      const premiumEmoji = scenario.isPremium ? '💎' : '🆓'

      text += `${statusEmoji} ${premiumEmoji} <b>${scenario.title}</b>\n`
      text += `   ${scenario.emoji || '🎭'} ${scenario.characterName}\n`
      text += `   ID: <code>${scenario.id}</code> | Level: ${scenario.difficultyLevel}\n`
      text += `   📸 ${scenario.photosCount} | 🎥 ${scenario.videosCount} | 🔞 ${scenario.adultVideosCount}\n\n`

      // Add button for each scenario
      keyboard.row().text(`${scenario.emoji || '🎭'} ${scenario.title}`, `admin:scenario:${scenario.id}`)
    }
  }

  // Pagination buttons
  const paginationRow = []
  if (page > 1) {
    paginationRow.push(InlineKeyboard.text('⬅️ Prev', `admin:scenarios:list:${page - 1}`))
  }
  if (page < totalPages) {
    paginationRow.push(InlineKeyboard.text('➡️ Next', `admin:scenarios:list:${page + 1}`))
  }
  if (paginationRow.length > 0) {
    keyboard.row(...paginationRow)
  }

  keyboard.row().text('🔙 Back', 'admin:scenarios')

  await ctx.editMessageText(text, {
    parse_mode: 'HTML',
    reply_markup: keyboard,
  })
})

// ==================== VIEW SCENARIO DETAILS ====================

feature.callbackQuery(/^admin:scenario:(\d+)$/, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const scenarioId = Number.parseInt(ctx.match[1])
  const scenario = await ScenarioService.getScenarioByIdAdmin(scenarioId)

  if (!scenario) {
    await ctx.editMessageText('❌ Scenario not found.')
    return
  }

  const statusEmoji = scenario.isActive ? '✅' : '❌'
  const premiumEmoji = scenario.isPremium ? '💎' : '🆓'

  let text = `${scenario.emoji || '🎭'} <b>${scenario.title}</b>\n\n`

  text += `<b>Status:</b> ${statusEmoji} ${scenario.isActive ? 'Active' : 'Inactive'}\n`
  text += `<b>Type:</b> ${premiumEmoji} ${scenario.isPremium ? 'Premium' : 'Free'}\n`
  text += `<b>ID:</b> <code>${scenario.id}</code>\n`
  text += `<b>Character:</b> ${scenario.characterName}\n`
  text += `<b>Difficulty:</b> Level ${scenario.difficultyLevel}\n\n`

  text += `<b>Content:</b>\n`
  text += `📸 Photos: ${scenario.photosCount}\n`
  text += `🎥 Videos: ${scenario.videosCount}\n`
  text += `🔞 Adult Videos: ${scenario.adultVideosCount}\n\n`

  text += `<b>Description:</b>\n${scenario.description || 'N/A'}\n\n`

  text += `<b>System Prompt:</b>\n<code>${scenario.systemPrompt.substring(0, 200)}${scenario.systemPrompt.length > 200 ? '...' : ''}</code>\n\n`

  text += `<b>Order:</b> ${scenario.orderIndex}\n`
  text += `<b>Created:</b> ${scenario.createdAt.toLocaleDateString()}\n`

  const keyboard = new InlineKeyboard()
    .text('✏️ Edit', `admin:scenario:edit:${scenarioId}`).text('🗑️ Delete', `admin:scenario:delete:confirm:${scenarioId}`)
    .row()
    .text(scenario.isActive ? '❌ Deactivate' : '✅ Activate', `admin:scenario:toggle:${scenarioId}`)
    .row()
    .text('🔙 Back to List', 'admin:scenarios:list')

  await ctx.editMessageText(text, {
    parse_mode: 'HTML',
    reply_markup: keyboard,
  })
})

// ==================== TOGGLE SCENARIO STATUS ====================

feature.callbackQuery(/^admin:scenario:toggle:(\d+)$/, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const scenarioId = Number.parseInt(ctx.match[1])
  const scenario = await ScenarioService.toggleScenarioStatus(scenarioId)

  if (!scenario) {
    await ctx.editMessageText('❌ Error toggling scenario status.')
    return
  }

  // Show updated scenario details
  const statusEmoji = scenario.isActive ? '✅' : '❌'
  const premiumEmoji = scenario.isPremium ? '💎' : '🆓'

  let text = `${scenario.emoji || '🎭'} <b>${scenario.title}</b>\n\n`
  text += `<b>Status:</b> ${statusEmoji} ${scenario.isActive ? 'Active' : 'Inactive'}\n`
  text += `<b>Type:</b> ${premiumEmoji} ${scenario.isPremium ? 'Premium' : 'Free'}\n`
  text += `<b>ID:</b> <code>${scenario.id}</code>\n`
  text += `<b>Character:</b> ${scenario.characterName}\n`
  text += `<b>Difficulty:</b> Level ${scenario.difficultyLevel}\n\n`
  text += `<b>Content:</b>\n`
  text += `📸 Photos: ${scenario.photosCount}\n`
  text += `🎥 Videos: ${scenario.videosCount}\n`
  text += `🔞 Adult Videos: ${scenario.adultVideosCount}\n\n`
  text += `<b>Description:</b>\n${scenario.description || 'N/A'}\n\n`
  text += `<b>System Prompt:</b>\n<code>${scenario.systemPrompt.substring(0, 200)}${scenario.systemPrompt.length > 200 ? '...' : ''}</code>\n\n`
  text += `<b>Order:</b> ${scenario.orderIndex}\n`
  text += `<b>Created:</b> ${scenario.createdAt.toLocaleDateString()}\n`

  const keyboard = new InlineKeyboard()
    .text('✏️ Edit', `admin:scenario:edit:${scenarioId}`).text('🗑️ Delete', `admin:scenario:delete:confirm:${scenarioId}`)
    .row()
    .text(scenario.isActive ? '❌ Deactivate' : '✅ Activate', `admin:scenario:toggle:${scenarioId}`)
    .row()
    .text('🔙 Back to List', 'admin:scenarios:list')

  await ctx.editMessageText(text, {
    parse_mode: 'HTML',
    reply_markup: keyboard,
  })
})

// ==================== DELETE CONFIRMATION ====================

feature.callbackQuery(/^admin:scenario:delete:confirm:(\d+)$/, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const scenarioId = Number.parseInt(ctx.match[1])
  const scenario = await ScenarioService.getScenarioByIdAdmin(scenarioId)

  if (!scenario) {
    await ctx.editMessageText('❌ Scenario not found.')
    return
  }

  const text = `🗑️ <b>Delete Scenario</b>\n\n`
    + `Are you sure you want to delete:\n\n`
    + `<b>${scenario.title}</b>\n`
    + `${scenario.emoji || '🎭'} ${scenario.characterName}\n\n`
    + `⚠️ <b>This action cannot be undone!</b>`

  const keyboard = new InlineKeyboard()
    .text('✅ Yes, Delete', `admin:scenario:delete:${scenarioId}`).text('❌ Cancel', `admin:scenario:${scenarioId}`)

  await ctx.editMessageText(text, {
    parse_mode: 'HTML',
    reply_markup: keyboard,
  })
})

// ==================== DELETE SCENARIO ====================

feature.callbackQuery(/^admin:scenario:delete:(\d+)$/, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const scenarioId = Number.parseInt(ctx.match[1])

  try {
    await ScenarioService.deleteScenario(scenarioId)

    await ctx.editMessageText(
      `✅ <b>Scenario Deleted</b>\n\n`
      + `Scenario ID ${scenarioId} has been permanently deleted.`,
      {
        parse_mode: 'HTML',
        reply_markup: new InlineKeyboard().text('🔙 Back to List', 'admin:scenarios:list'),
      },
    )
  }
  catch (error) {
    console.error('Error deleting scenario:', error)
    await ctx.editMessageText('❌ Error deleting scenario. It may be in use.')
  }
})

// ==================== CREATE/EDIT SCENARIO (PLACEHOLDER) ====================

feature.callbackQuery('admin:scenarios:create', requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const text = `➕ <b>Create New Scenario</b>\n\n`
    + `To create a new scenario, use the following command format in this channel:\n\n`
    + `<code>/create_scenario</code>\n`
    + `<code>Title: Your Scenario Title</code>\n`
    + `<code>Emoji: 🔥</code>\n`
    + `<code>Character: Character Name</code>\n`
    + `<code>Premium: yes/no</code>\n`
    + `<code>Difficulty: 1-3</code>\n`
    + `<code>Photos: 100</code>\n`
    + `<code>Videos: 10</code>\n`
    + `<code>Adult: 5</code>\n`
    + `<code>Description: Your description here</code>\n`
    + `<code>System Prompt: Your AI prompt here</code>\n\n`
    + `<i>All fields except Description are required.</i>`

  await ctx.editMessageText(text, {
    parse_mode: 'HTML',
    reply_markup: new InlineKeyboard().text('🔙 Back', 'admin:scenarios'),
  })
})

feature.callbackQuery(/^admin:scenario:edit:(\d+)$/, requireChannelAdmin, async (ctx) => {
  await ctx.answerCallbackQuery()

  const scenarioId = Number.parseInt(ctx.match[1])

  const text = `✏️ <b>Edit Scenario</b>\n\n`
    + `To edit scenario ID ${scenarioId}, use the following command format:\n\n`
    + `<code>/edit_scenario ${scenarioId}</code>\n`
    + `<code>Title: New Title (optional)</code>\n`
    + `<code>Emoji: 🎭 (optional)</code>\n`
    + `<code>Character: New Name (optional)</code>\n`
    + `<code>Premium: yes/no (optional)</code>\n`
    + `<code>Difficulty: 1-3 (optional)</code>\n`
    + `<code>Photos: 150 (optional)</code>\n`
    + `<code>Videos: 15 (optional)</code>\n`
    + `<code>Adult: 8 (optional)</code>\n`
    + `<code>Description: New description (optional)</code>\n`
    + `<code>System Prompt: New prompt (optional)</code>\n\n`
    + `<i>Only include fields you want to change.</i>`

  await ctx.editMessageText(text, {
    parse_mode: 'HTML',
    reply_markup: new InlineKeyboard().text('🔙 Back', `admin:scenario:${scenarioId}`),
  })
})

// ==================== CREATE & EDIT SCENARIO COMMANDS ====================

feature.on('channel_post:text', requireChannelAdmin, async (ctx, next) => {
  const text = ctx.channelPost.text
  
  // Handle /create_scenario
  if (text.startsWith('/create_scenario')) {
    await handleCreateScenario(ctx, text)
    return
  }
  
  // Handle /edit_scenario
  if (text.startsWith('/edit_scenario')) {
    await handleEditScenario(ctx, text)
    return
  }

  // Not a scenario command, pass to next handler
  return next()
})

// ==================== CREATE SCENARIO HANDLER ====================

async function handleCreateScenario(ctx: any, text: string) {
  try {
    // Parse the multi-line command
    const lines = text.split('\n').slice(1) // Skip the command line
    const data: Record<string, string> = {}

    for (const line of lines) {
      const match = line.match(/^(.+?):\s*(.+)$/)
      if (match) {
        const [, key, value] = match
        data[key.trim().toLowerCase()] = value.trim()
      }
    }

    // Validate required fields
    const required = ['title', 'emoji', 'character', 'premium', 'difficulty', 'photos', 'videos', 'adult', 'system prompt']
    const missing = required.filter(field => !data[field])

    if (missing.length > 0) {
      await ctx.reply(
        `❌ <b>Missing Required Fields:</b>\n\n${missing.map(f => `• ${f}`).join('\n')}\n\n<i>Please include all required fields.</i>`,
        { parse_mode: 'HTML' },
      )
      return
    }

    // Validate premium field
    if (!['yes', 'no'].includes(data.premium.toLowerCase())) {
      await ctx.reply('❌ Premium must be "yes" or "no"', { parse_mode: 'HTML' })
      return
    }

    // Validate difficulty
    const difficulty = Number.parseInt(data.difficulty)
    if (Number.isNaN(difficulty) || difficulty < 1 || difficulty > 3) {
      await ctx.reply('❌ Difficulty must be 1, 2, or 3', { parse_mode: 'HTML' })
      return
    }

    // Create scenario
    const scenario = await ScenarioService.createScenario({
      title: data.title,
      emoji: data.emoji,
      characterName: data.character,
      isPremium: data.premium.toLowerCase() === 'yes',
      difficultyLevel: difficulty,
      photosCount: Number.parseInt(data.photos) || 0,
      videosCount: Number.parseInt(data.videos) || 0,
      adultVideosCount: Number.parseInt(data.adult) || 0,
      description: data.description || null,
      systemPrompt: data['system prompt'],
      isActive: true,
      orderIndex: 0,
    })

    const premiumEmoji = scenario.isPremium ? '💎' : '🆓'

    const responseText = `✅ <b>Scenario Created!</b>\n\n`
      + `${scenario.emoji || '🎭'} <b>${scenario.title}</b>\n\n`
      + `<b>Type:</b> ${premiumEmoji} ${scenario.isPremium ? 'Premium' : 'Free'}\n`
      + `<b>ID:</b> <code>${scenario.id}</code>\n`
      + `<b>Character:</b> ${scenario.characterName}\n`
      + `<b>Difficulty:</b> Level ${scenario.difficultyLevel}\n\n`
      + `<b>Content:</b>\n`
      + `📸 Photos: ${scenario.photosCount}\n`
      + `🎥 Videos: ${scenario.videosCount}\n`
      + `🔞 Adult Videos: ${scenario.adultVideosCount}\n`

    const keyboard = new InlineKeyboard()
      .text('👁️ View Details', `admin:scenario:${scenario.id}`)
      .row()
      .text('📋 Back to List', 'admin:scenarios:list')

    await ctx.reply(responseText, {
      parse_mode: 'HTML',
      reply_markup: keyboard,
    })
  }
  catch (error) {
    console.error('Error creating scenario:', error)
    await ctx.reply(
      `❌ <b>Error Creating Scenario</b>\n\n${error instanceof Error ? error.message : 'Unknown error'}`,
      { parse_mode: 'HTML' },
    )
  }
}

// ==================== EDIT SCENARIO HANDLER ====================

async function handleEditScenario(ctx: any, text: string) {
  try {
    // Extract scenario ID from command
    const commandLine = text.split('\n')[0]
    const idMatch = commandLine.match(/\/edit_scenario\s+(\d+)/)

    if (!idMatch) {
      await ctx.reply(
        `❌ <b>Invalid Command Format</b>\n\nUse: <code>/edit_scenario [ID]</code>`,
        { parse_mode: 'HTML' },
      )
      return
    }

    const scenarioId = Number.parseInt(idMatch[1])

    // Check if scenario exists
    const existing = await ScenarioService.getScenarioByIdAdmin(scenarioId)
    if (!existing) {
      await ctx.reply(`❌ Scenario ID ${scenarioId} not found.`, { parse_mode: 'HTML' })
      return
    }

    // Parse the fields to update
    const lines = text.split('\n').slice(1) // Skip the command line
    const updates: Record<string, string> = {}

    for (const line of lines) {
      const match = line.match(/^(.+?):\s*(.+)$/)
      if (match) {
        const [, key, value] = match
        updates[key.trim().toLowerCase()] = value.trim()
      }
    }

    if (Object.keys(updates).length === 0) {
      await ctx.reply('❌ No fields to update. Please specify at least one field.', { parse_mode: 'HTML' })
      return
    }

    // Build update object
    const updateData: any = {}

    if (updates.title)
      updateData.title = updates.title
    if (updates.emoji)
      updateData.emoji = updates.emoji
    if (updates.character)
      updateData.characterName = updates.character
    if (updates.description)
      updateData.description = updates.description
    if (updates['system prompt'])
      updateData.systemPrompt = updates['system prompt']

    if (updates.premium) {
      if (!['yes', 'no'].includes(updates.premium.toLowerCase())) {
        await ctx.reply('❌ Premium must be "yes" or "no"', { parse_mode: 'HTML' })
        return
      }
      updateData.isPremium = updates.premium.toLowerCase() === 'yes'
    }

    if (updates.difficulty) {
      const difficulty = Number.parseInt(updates.difficulty)
      if (Number.isNaN(difficulty) || difficulty < 1 || difficulty > 3) {
        await ctx.reply('❌ Difficulty must be 1, 2, or 3', { parse_mode: 'HTML' })
        return
      }
      updateData.difficultyLevel = difficulty
    }

    if (updates.photos)
      updateData.photosCount = Number.parseInt(updates.photos) || 0
    if (updates.videos)
      updateData.videosCount = Number.parseInt(updates.videos) || 0
    if (updates.adult)
      updateData.adultVideosCount = Number.parseInt(updates.adult) || 0

    // Update scenario
    const scenario = await ScenarioService.updateScenario(scenarioId, updateData)

    if (!scenario) {
      await ctx.reply('❌ Error updating scenario.', { parse_mode: 'HTML' })
      return
    }

    const premiumEmoji = scenario.isPremium ? '💎' : '🆓'

    const responseText = `✅ <b>Scenario Updated!</b>\n\n`
      + `${scenario.emoji || '🎭'} <b>${scenario.title}</b>\n\n`
      + `<b>Type:</b> ${premiumEmoji} ${scenario.isPremium ? 'Premium' : 'Free'}\n`
      + `<b>ID:</b> <code>${scenario.id}</code>\n`
      + `<b>Character:</b> ${scenario.characterName}\n`
      + `<b>Difficulty:</b> Level ${scenario.difficultyLevel}\n\n`
      + `<b>Content:</b>\n`
      + `📸 Photos: ${scenario.photosCount}\n`
      + `🎥 Videos: ${scenario.videosCount}\n`
      + `🔞 Adult Videos: ${scenario.adultVideosCount}\n\n`
      + `<b>Fields updated:</b> ${Object.keys(updates).join(', ')}`

    const keyboard = new InlineKeyboard()
      .text('👁️ View Details', `admin:scenario:${scenario.id}`)
      .row()
      .text('📋 Back to List', 'admin:scenarios:list')

    await ctx.reply(responseText, {
      parse_mode: 'HTML',
      reply_markup: keyboard,
    })
  }
  catch (error) {
    console.error('Error editing scenario:', error)
    await ctx.reply(
      `❌ <b>Error Editing Scenario</b>\n\n${error instanceof Error ? error.message : 'Unknown error'}`,
      { parse_mode: 'HTML' },
    )
  }
}

export { composer as adminScenariosFeature }
