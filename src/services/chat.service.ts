import type { chatMessagesTable as ChatMessageType, conversationsTable as ConversationType, scenariosTable as ScenarioType } from '../db/schema.js'
import { and, asc, desc, eq } from 'drizzle-orm'
import { db } from '../db/index.js'
import {
  chatMessagesTable,
  conversationsTable,
  scenariosTable,
  userScenarioProgressTable,
} from '../db/schema.js'
import { logger } from '../logger.js'
import { AIService } from './ai.service.js'

// Type helpers
type Conversation = typeof ConversationType.$inferSelect
type ChatMessage = typeof ChatMessageType.$inferSelect
type Scenario = typeof ScenarioType.$inferSelect

export class ChatService {
  /**
   * Start a new conversation for a user in a specific scenario
   */
  static async createConversation(
    userId: number,
    scenarioId: number,
  ): Promise<{ conversationId: number, scenario: Scenario }> {
    try {
      // Check if user already has an active conversation in this scenario
      const existingConversation = await db.query.conversationsTable.findFirst({
        where: and(
          eq(conversationsTable.userId, userId),
          eq(conversationsTable.scenarioId, scenarioId),
          eq(conversationsTable.isActive, true),
        ),
        with: {
          scenario: true,
        },
      })

      if (existingConversation) {
        logger.info(`User ${userId} already has active conversation ${existingConversation.id}`)
        return {
          conversationId: existingConversation.id,
          scenario: existingConversation.scenario,
        }
      }

      // Get scenario
      const scenario = await db.query.scenariosTable.findFirst({
        where: eq(scenariosTable.id, scenarioId),
      })

      if (!scenario) {
        throw new Error(`Scenario ${scenarioId} not found`)
      }

      // Get or create user scenario progress
      let userProgress = await db.query.userScenarioProgressTable.findFirst({
        where: and(
          eq(userScenarioProgressTable.userId, userId),
          eq(userScenarioProgressTable.scenarioId, scenarioId),
        ),
      })

      if (!userProgress) {
        const [newProgress] = await db
          .insert(userScenarioProgressTable)
          .values({
            userId,
            scenarioId,
            currentStep: 0,
            isCompleted: false,
          })
          .returning()
        userProgress = newProgress
      }

      // Create new conversation
      const [conversation] = await db
        .insert(conversationsTable)
        .values({
          userId,
          scenarioId,
          userScenarioProgressId: userProgress.id,
          messageCount: 0,
          isActive: true,
          metadata: {
            characterName: scenario.characterName,
          },
        })
        .returning()

      logger.info(`Created new conversation ${conversation.id} for user ${userId} in scenario ${scenarioId}`)

      return {
        conversationId: conversation.id,
        scenario,
      }
    }
    catch (error) {
      logger.error({ error }, `Failed to create conversation for user ${userId}`)
      throw error
    }
  }

  /**
   * Process user message and get AI response
   */
  static async processUserMessage(
    conversationId: number,
    userMessage: string,
  ): Promise<string> {
    try {
      logger.info(`📨 Processing message for conversation ${conversationId}`)

      // Get conversation with scenario and chat history
      const conversation = await db.query.conversationsTable.findFirst({
        where: eq(conversationsTable.id, conversationId),
        with: {
          scenario: true,
          user: true,
        },
      })

      if (!conversation) {
        logger.error(`❌ Conversation ${conversationId} not found`)
        throw new Error(`Conversation ${conversationId} not found`)
      }

      logger.info(`✅ Found conversation, scenario: ${conversation.scenario.title}`)

      // Get recent chat history (last 10 messages for context)
      const chatHistory = await db.query.chatMessagesTable.findMany({
        where: eq(chatMessagesTable.conversationId, conversationId),
        orderBy: asc(chatMessagesTable.createdAt),
        limit: 10,
      })

      logger.info(`📚 Chat history: ${chatHistory.length} messages`)

      // Store user message
      await db.insert(chatMessagesTable).values({
        conversationId,
        role: 'user',
        content: userMessage,
      })

      logger.info(`💾 Stored user message`)
      logger.info(`🤖 Calling AI service...`)

      // Generate AI response
      let aiResponse: string
      try {
        aiResponse = await AIService.generateResponse({
          scenario: conversation.scenario,
          chatHistory,
          userMessage,
          userNickname: conversation.user?.nickname || undefined,
        })
        logger.info(`✨ Got AI response (${aiResponse.length} chars): ${aiResponse.substring(0, 100)}...`)
      }
      catch (aiError) {
        logger.error({ aiError }, `❌ AI Service failed for conversation ${conversationId}`)
        // Re-throw to be caught by outer catch
        throw new Error(`AI Service failed: ${aiError instanceof Error ? aiError.message : 'Unknown error'}`)
      }

      // Store AI response
      await db.insert(chatMessagesTable).values({
        conversationId,
        role: 'assistant',
        content: aiResponse,
      })

      // Update conversation metadata
      await db
        .update(conversationsTable)
        .set({
          messageCount: conversation.messageCount + 2, // user + assistant
          lastMessageAt: new Date(),
        })
        .where(eq(conversationsTable.id, conversationId))

      logger.info(`Processed message in conversation ${conversationId}`)

      return aiResponse
    }
    catch (error) {
      logger.error({ error }, `Failed to process message in conversation ${conversationId}`)
      throw error
    }
  }

  /**
   * Get conversation history
   */
  static async getConversationHistory(conversationId: number): Promise<ChatMessage[]> {
    return db.query.chatMessagesTable.findMany({
      where: eq(chatMessagesTable.conversationId, conversationId),
      orderBy: asc(chatMessagesTable.createdAt),
    })
  }

  /**
   * End/close a conversation
   */
  static async endConversation(conversationId: number): Promise<void> {
    await db
      .update(conversationsTable)
      .set({
        isActive: false,
        endedAt: new Date(),
      })
      .where(eq(conversationsTable.id, conversationId))

    logger.info(`Ended conversation ${conversationId}`)
  }

  /**
   * Get user's active conversations
   */
  static async getUserActiveConversations(userId: number): Promise<Conversation[]> {
    return db.query.conversationsTable.findMany({
      where: and(
        eq(conversationsTable.userId, userId),
        eq(conversationsTable.isActive, true),
      ),
      orderBy: desc(conversationsTable.lastMessageAt),
      with: {
        scenario: true,
      },
    })
  }

  /**
   * Get conversation by ID with full context
   */
  static async getConversation(conversationId: number) {
    return db.query.conversationsTable.findFirst({
      where: eq(conversationsTable.id, conversationId),
      with: {
        scenario: true,
        user: true,
      },
    })
  }
}
