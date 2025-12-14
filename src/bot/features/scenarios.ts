import type { Context } from '#root/bot/context.js'
import { MenuAction, menuActions } from '#root/bot/callback-data/menu.js'
import { ScenarioAction, scenarioActions } from '#root/bot/callback-data/scenarios.js'
import { logHandle } from '#root/bot/helpers/logging.js'
import { db } from '#root/db/index.js'
import { scenariosTable, usersTable } from '#root/db/schema.js'
import { ScenarioService } from '#root/services/scenario.service.js'
import { UserService } from '#root/services/user.service.js'
import { eq } from 'drizzle-orm'
import { Composer, InlineKeyboard } from 'grammy'

const composer = new Composer<Context>()

const feature = composer.chatType('private')

// Show Scenarios Menu
feature.callbackQuery(
  menuActions.filter({ action: MenuAction.SCENARIOS }),
  logHandle('callback-scenarios'),
  async (ctx) => {
    await ctx.answerCallbackQuery()

    const scenariosText = `<b>🎭 ${ctx.t('scenarios-title')}</b>\n\n${ctx.t('scenarios-description')}`

    const keyboard = new InlineKeyboard()
      .text(`💚 ${ctx.t('btn-free-scenarios')}`, scenarioActions.pack({ action: ScenarioAction.FREE_LIST, id: 0 }))
      .row()
      .text(`⭐ ${ctx.t('btn-premium-scenarios')}`, scenarioActions.pack({ action: ScenarioAction.PREMIUM_LIST, id: 0 }))
      .row()
      .text(`↩️ ${ctx.t('btn-back-menu')}`, menuActions.pack({ action: MenuAction.BACK_MENU, id: 0 }))

    return ctx.editMessageText(scenariosText, {
      reply_markup: keyboard,
    })
  },
)

// Show Free Scenarios List
feature.callbackQuery(
  scenarioActions.filter({ action: ScenarioAction.FREE_LIST }),
  logHandle('callback-free-scenarios-list'),
  async (ctx) => {
    await ctx.answerCallbackQuery()

    const scenarios = await ScenarioService.getFreeScenarios()

    const scenariosText = `<b>💚 ${ctx.t('scenarios-list-title')}</b>\n${ctx.t('scenarios-list-subtitle')}`

    const keyboard = new InlineKeyboard()

    for (const scenario of scenarios) {
      keyboard
        .text(
          `${scenario.emoji} ${scenario.title}`,
          scenarioActions.pack({ action: ScenarioAction.VIEW_DETAILS, id: scenario.id }),
        )
        .row()
    }

    keyboard.text(`↩️ ${ctx.t('btn-back')}`, menuActions.pack({ action: MenuAction.SCENARIOS, id: 0 }))

    return ctx.editMessageText(scenariosText, {
      reply_markup: keyboard,
    })
  },
)

// Show Premium Scenarios List
feature.callbackQuery(
  scenarioActions.filter({ action: ScenarioAction.PREMIUM_LIST }),
  logHandle('callback-premium-scenarios-list'),
  async (ctx) => {
    await ctx.answerCallbackQuery()

    const scenarios = await ScenarioService.getPremiumScenarios()

    const scenariosText = `<b>⭐ ${ctx.t('scenarios-list-title')}</b>\n${ctx.t('scenarios-list-subtitle')}`

    const keyboard = new InlineKeyboard()

    for (const scenario of scenarios) {
      keyboard
        .text(
          `${scenario.emoji} ${scenario.title}`,
          scenarioActions.pack({ action: ScenarioAction.VIEW_DETAILS, id: scenario.id }),
        )
        .row()
    }

    keyboard.text(`↩️ ${ctx.t('btn-back')}`, menuActions.pack({ action: MenuAction.SCENARIOS, id: 0 }))

    return ctx.editMessageText(scenariosText, {
      reply_markup: keyboard,
    })
  },
)

// View Scenario Details
feature.callbackQuery(
  scenarioActions.filter({ action: ScenarioAction.VIEW_DETAILS }),
  logHandle('callback-scenario-details'),
  async (ctx) => {
    if (!ctx.from)
      return

    await ctx.answerCallbackQuery()

    const data = scenarioActions.unpack(ctx.callbackQuery.data)
    const scenario = await ScenarioService.getScenarioById(data.id)

    if (!scenario) {
      return ctx.answerCallbackQuery('Scenario not found')
    }

    // Get difficulty level text
    const difficultyEmoji = scenario.difficultyLevel === 1 ? '🟢' : scenario.difficultyLevel === 2 ? '🟡' : '🔴'

    const detailsText = `${scenario.emoji} <b>${scenario.title}</b>\n\n${scenario.description}\n\n${ctx.t('scenario-details-difficulty', { difficulty: difficultyEmoji })}\n\n<b>${ctx.t('scenario-unlocked')}</b>\n📸 ${ctx.t('scenario-photos', { count: scenario.photosCount })}\n🎬 ${ctx.t('scenario-videos', { count: scenario.videosCount })}\n🔞 ${ctx.t('scenario-adult-videos', { count: scenario.adultVideosCount })}`

    const keyboard = new InlineKeyboard()

    // Check if user can access this scenario
    const isPremium = await UserService.isPremiumUser(ctx.from.id.toString())

    if (scenario.isPremium && !isPremium) {
      keyboard.text(`⭐ ${ctx.t('btn-get-premium-unlock')}`, menuActions.pack({ action: MenuAction.UPGRADE_PREMIUM, id: 0 }))
    }
    else {
      // Check if user has an ACTIVE CONVERSATION in this scenario
      const user = await db.query.usersTable.findFirst({
        where: eq(usersTable.telegramId, ctx.from.id.toString()),
      })

      if (user) {
        const { ChatService } = await import('#root/services/chat.service.js')
        const activeConversations = await ChatService.getUserActiveConversations(user.id)
        const hasActiveChat = activeConversations.some(c => c.scenarioId === scenario.id)

        if (hasActiveChat) {
          // User has active conversation - show BOTH continue and start new
          keyboard
            .text(`✨ ${ctx.t('btn-continue')}`, scenarioActions.pack({ action: ScenarioAction.CONTINUE_CHAT, id: scenario.id }))
            .row()
            .text(`🔄 ${ctx.t('btn-start-new')}`, scenarioActions.pack({ action: ScenarioAction.START_NEW, id: scenario.id }))
        }
        else {
          // No active conversation - show ONLY start chat option
          keyboard.text(`💬 ${ctx.t('btn-start-chat')}`, `chat:start:${scenario.id}`)
        }
      }
      else {
        // New user - show start chat
        keyboard.text(`💬 ${ctx.t('btn-start-chat')}`, `chat:start:${scenario.id}`)
      }
    }

    keyboard
      .row()
      .text(`↩️ ${ctx.t('btn-back-list')}`, scenarioActions.pack({ action: scenario.isPremium ? ScenarioAction.PREMIUM_LIST : ScenarioAction.FREE_LIST, id: 0 }))
      .row()
      .text(`« ${ctx.t('btn-back-menu')}`, menuActions.pack({ action: MenuAction.BACK_MENU, id: 0 }))

    return ctx.editMessageText(detailsText, {
      reply_markup: keyboard,
    })
  },
)

// Start Chat
feature.callbackQuery(
  scenarioActions.filter({ action: ScenarioAction.START_CHAT }),
  logHandle('callback-start-chat'),
  async (ctx) => {
    if (!ctx.from)
      return

    await ctx.answerCallbackQuery()

    const data = scenarioActions.unpack(ctx.callbackQuery.data)
    const scenario = await ScenarioService.getScenarioById(data.id)

    if (!scenario) {
      return ctx.answerCallbackQuery('Scenario not found')
    }

    // Start the scenario
    await ScenarioService.startScenario(ctx.from.id.toString(), scenario.id)

    // Show chat interface
    const chatText = `${ctx.t('chat-live')}\n\n<i>${ctx.t('chat-confidential')}</i>`

    // For now, just show a message. In production, this would connect to AI chat
    await ctx.editMessageText(chatText)

    // Note: Full chat implementation with AI would go here
    // This would involve integrating with an AI API and managing conversation state
  },
)

// Continue Chat
feature.callbackQuery(
  scenarioActions.filter({ action: ScenarioAction.CONTINUE_CHAT }),
  logHandle('callback-continue-chat'),
  async (ctx) => {
    if (!ctx.from)
      return

    await ctx.answerCallbackQuery()

    const data = scenarioActions.unpack(ctx.callbackQuery.data)

    // Get user from database (need internal ID)
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, ctx.from.id.toString()),
    })

    if (!user) {
      return ctx.answerCallbackQuery({
        text: 'User not found',
        show_alert: true,
      })
    }

    // Get active conversation
    const { ChatService } = await import('#root/services/chat.service.js')
    const activeConversations = await ChatService.getUserActiveConversations(user.id)
    const conversation = activeConversations.find(c => c.scenarioId === data.id)

    if (!conversation) {
      return ctx.answerCallbackQuery({
        text: 'No active conversation found',
        show_alert: true,
      })
    }

    // Get scenario
    const scenario = await ScenarioService.getScenarioById(data.id)
    if (!scenario) {
      return ctx.answerCallbackQuery('Scenario not found')
    }

    // Set user state to "in_chat" BEFORE sending messages
    ctx.session.inChat = true
    ctx.session.activeConversationId = conversation.id

    // Delete the old menu message to clean up
    try {
      await ctx.deleteMessage()
    }
    catch {
      // Ignore if message can't be deleted
    }

    // Send continue message as a NEW message
    await ctx.reply(
      `💬 <b>${scenario.title}</b>\n\n<i>Continuing your conversation... ✍️ Send a message to continue!</i>`,
      {
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: '🔚 End Chat',
                callback_data: `chat:end:${conversation.id}`,
              },
            ],
            [
              {
                text: '📊 Chat Stats',
                callback_data: `chat:stats:${conversation.id}`,
              },
            ],
          ],
        },
      },
    )
  },
)

// Start New Chat
feature.callbackQuery(
  scenarioActions.filter({ action: ScenarioAction.START_NEW }),
  logHandle('callback-start-new-chat'),
  async (ctx) => {
    if (!ctx.from)
      return

    await ctx.answerCallbackQuery()

    const data = scenarioActions.unpack(ctx.callbackQuery.data)

    // Get full scenario from database for chat service
    const scenario = await db.query.scenariosTable.findFirst({
      where: eq(scenariosTable.id, data.id),
    })

    if (!scenario) {
      return ctx.answerCallbackQuery('Scenario not found')
    }

    // Get user from database (need internal ID)
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, ctx.from.id.toString()),
    })

    if (!user) {
      return ctx.answerCallbackQuery('User not found. Please use /start first.')
    }

    // End any existing active conversation first
    const { ChatService } = await import('#root/services/chat.service.js')
    const activeConversations = await ChatService.getUserActiveConversations(user.id)
    const existingConversation = activeConversations.find(c => c.scenarioId === data.id)

    if (existingConversation) {
      await ChatService.endConversation(existingConversation.id)
    }

    // Start new conversation with internal user ID
    const { conversationId, scenario: scenarioData } = await ChatService.createConversation(
      user.id,
      scenario.id,
    )

    // Use scenario description as welcome message
    const welcomeMessage = scenario.description || `Chat with ${scenarioData.characterName}`

    // Set user state to "in_chat" BEFORE sending messages
    ctx.session.inChat = true
    ctx.session.activeConversationId = conversationId

    // Delete the old menu message to clean up
    try {
      await ctx.deleteMessage()
    }
    catch {
      // Ignore if message can't be deleted
    }

    // Send welcome message as a NEW message with chat controls
    await ctx.reply(
      `💬 <b>${scenario.title}</b>\n\n${welcomeMessage}\n\n<i>✍️ You can now type your messages below...</i>`,
      {
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: '🔚 End Chat',
                callback_data: `chat:end:${conversationId}`,
              },
            ],
            [
              {
                text: '📊 Chat Stats',
                callback_data: `chat:stats:${conversationId}`,
              },
            ],
          ],
        },
      },
    )
  },
)

export { composer as scenariosFeature }
