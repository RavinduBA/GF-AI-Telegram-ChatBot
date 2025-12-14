import type { Context } from '../context.js'
import { eq } from 'drizzle-orm'
import { Composer } from 'grammy'
import { db } from '../../db/index.js'
import { scenariosTable, usersTable } from '../../db/schema.js'
import { logger } from '../../logger.js'
import { ChatService } from '../../services/chat.service.js'
import { MenuAction, menuActions } from '../callback-data/menu.js'
import { logHandle } from '../helpers/logging.js'

const composer = new Composer<Context>()

const feature = composer.chatType('private')

/**
 * Handle starting a chat from a scenario
 * Triggered when user clicks "Start Chat" button from scenario details
 */
feature.callbackQuery(/^chat:start:(\d+)$/, logHandle('chat:start'), async (ctx) => {
  const scenarioId = Number(ctx.match[1])

  try {
    // Get user from database (need internal ID, not Telegram ID)
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, ctx.from.id.toString()),
    })

    if (!user) {
      await ctx.answerCallbackQuery({
        text: '❌ User not found. Please use /start first.',
        show_alert: true,
      })
      return
    }

    // Get scenario details
    const scenario = await db.query.scenariosTable.findFirst({
      where: eq(scenariosTable.id, scenarioId),
    })

    if (!scenario) {
      await ctx.answerCallbackQuery({
        text: '❌ Scenario not found',
        show_alert: true,
      })
      return
    }

    // Check if scenario is active
    if (!scenario.isActive) {
      await ctx.answerCallbackQuery({
        text: '❌ This scenario is not available',
        show_alert: true,
      })
      return
    }

    // Start new conversation with internal user ID
    const { conversationId, scenario: scenarioData } = await ChatService.createConversation(
      user.id,
      scenario.id,
    )

    // Use scenario description as welcome message
    const welcomeMessage = scenario.description || `Chat with ${scenarioData.characterName}`

    await ctx.answerCallbackQuery()

    // Set user state to "in_chat" BEFORE sending messages
    ctx.session.inChat = true
    ctx.session.activeConversationId = conversationId

    // Send welcome message with chat controls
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

    logger.info(
      `User ${ctx.from.id} started chat in scenario ${scenarioId} (conversation ${conversationId})`,
    )
    logger.info(
      `Session after start chat: ${JSON.stringify({
        inChat: ctx.session.inChat,
        activeConversationId: ctx.session.activeConversationId,
        chatId: ctx.chat?.id,
      })}`,
    )
  }
  catch (error) {
    logger.error({ error }, 'Error starting chat')
    await ctx.answerCallbackQuery({
      text: '❌ Failed to start chat. Please try again.',
      show_alert: true,
    })
  }
})

/**
 * Handle user messages during active chat
 */
feature.on('message:text', logHandle('chat:message'), async (ctx) => {
  // Check if user is in an active chat
  if (!ctx.session.inChat || !ctx.session.activeConversationId) {
    return // Let other handlers process this message
  }

  const conversationId = ctx.session.activeConversationId
  const userMessage = ctx.message.text

  try {
    // Show typing indicator
    await ctx.replyWithChatAction('typing')

    // Process message and get AI response
    const aiResponse = await ChatService.processUserMessage(
      conversationId,
      userMessage,
    )

    // Send AI response
    await ctx.reply(aiResponse, {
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
    })

    logger.info(
      `User ${ctx.from.id} sent message in conversation ${conversationId}`,
    )
  }
  catch (error: unknown) {
    logger.error(error)
    await ctx.reply(
      '❌ Sorry, something went wrong. Please try again or end the chat.',
    )
  }
})

/**
 * Handle ending a chat
 */
feature.callbackQuery(/^chat:end:(\d+)$/, logHandle('chat:end'), async (ctx) => {
  const conversationId = Number(ctx.match[1])

  try {
    // Get conversation stats before ending
    // Get conversation and history for stats
    const history = await ChatService.getConversationHistory(conversationId)

    const userMessages = history.filter(m => m.role === 'user').length
    const aiMessages = history.filter(m => m.role === 'assistant').length

    // End the conversation
    await ChatService.endConversation(conversationId)

    // Clear session
    ctx.session.inChat = false
    ctx.session.activeConversationId = undefined

    await ctx.answerCallbackQuery({
      text: '✅ Chat ended',
    })

    // Send summary
    await ctx.editMessageText(
      `💬 <b>Chat Ended</b>\n\n`
      + `📊 <b>Statistics:</b>\n`
      + `• Total messages: ${history.length}\n`
      + `• Your messages: ${userMessages}\n`
      + `• AI responses: ${aiMessages}\n\n`
      + `Thanks for chatting! 💖`,
      {
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: '🔄 Start New Chat',
                callback_data: menuActions.pack({ action: MenuAction.SCENARIOS, id: 0 }),
              },
            ],
            [
              {
                text: '« Back to Menu',
                callback_data: menuActions.pack({ action: MenuAction.BACK_MENU, id: 0 }),
              },
            ],
          ],
        },
      },
    )

    logger.info(`User ${ctx.from.id} ended conversation ${conversationId}`)
  }
  catch (error: unknown) {
    logger.error(error)
    await ctx.answerCallbackQuery({
      text: '❌ Failed to end chat',
      show_alert: true,
    })
  }
})

/**
 * Show chat statistics
 */
feature.callbackQuery(
  /^chat:stats:(\d+)$/,
  logHandle('chat:stats'),
  async (ctx) => {
    const conversationId = Number(ctx.match[1])

    try {
      const conversation = await ChatService.getConversation(conversationId)

      if (!conversation) {
        await ctx.answerCallbackQuery({
          text: '❌ Conversation not found',
          show_alert: true,
        })
        return
      }

      const history = await ChatService.getConversationHistory(conversationId)
      const userMessages = history.filter(m => m.role === 'user').length
      const aiMessages = history.filter(m => m.role === 'assistant').length

      await ctx.answerCallbackQuery()

      await ctx.reply(
        `📊 <b>Chat Statistics</b>\n\n`
        + `• Total messages: ${history.length}\n`
        + `• Your messages: ${userMessages}\n`
        + `• AI responses: ${aiMessages}\n`
        + `• Status: ${conversation.isActive ? '🟢 Active' : '🔴 Ended'}`,
        {
          parse_mode: 'HTML',
        },
      )
    }
    catch (error: unknown) {
      logger.error(error)
      await ctx.answerCallbackQuery({
        text: '❌ Failed to load stats',
        show_alert: true,
      })
    }
  },
)

/**
 * Handle resuming an active chat
 * If user has active conversation, show them they can continue
 */
export async function checkActiveConversation(
  ctx: Context,
  scenarioId: number,
): Promise<boolean> {
  if (!ctx.from)
    return false

  // Get user from database (need internal ID)
  const user = await db.query.usersTable.findFirst({
    where: eq(usersTable.telegramId, ctx.from.id.toString()),
  })

  if (!user)
    return false

  const activeConversations = await ChatService.getUserActiveConversations(user.id)
  const activeConversation = activeConversations.find(c => c.scenarioId === scenarioId)

  if (activeConversation) {
    // User has active conversation in this scenario
    ctx.session.inChat = true
    ctx.session.activeConversationId = activeConversation.id
    return true
  }

  return false
}

export { composer as chatFeature }
