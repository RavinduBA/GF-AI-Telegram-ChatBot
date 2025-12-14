import { db } from '#root/db/index.js'
import { scenariosTable, userScenarioProgressTable, usersTable } from '#root/db/schema.js'
import { and, eq } from 'drizzle-orm'

export interface ScenarioInfo {
  id: number
  title: string
  description: string
  emoji: string
  isPremium: boolean
  photosCount: number
  videosCount: number
  adultVideosCount: number
  difficultyLevel: number
}

export interface CreateScenarioDto {
  title: string
  description: string | null
  emoji: string | null
  characterName: string
  systemPrompt: string
  isPremium: boolean
  difficultyLevel: number
  photosCount: number
  videosCount: number
  adultVideosCount: number
  categoryId?: number | null
  thumbnailUrl?: string | null
  messagesRequired?: number
  orderIndex?: number
  isActive?: boolean
}

export interface UpdateScenarioDto {
  title?: string
  description?: string | null
  emoji?: string | null
  characterName?: string
  systemPrompt?: string
  isPremium?: boolean
  difficultyLevel?: number
  photosCount?: number
  videosCount?: number
  adultVideosCount?: number
  categoryId?: number | null
  thumbnailUrl?: string | null
  messagesRequired?: number
  orderIndex?: number
  isActive?: boolean
}

export class ScenarioService {
  static async getFreeScenarios(): Promise<ScenarioInfo[]> {
    const scenarios = await db.query.scenariosTable.findMany({
      where: and(
        eq(scenariosTable.isPremium, false),
        eq(scenariosTable.isActive, true),
      ),
      orderBy: (scenarios, { asc }) => [asc(scenarios.orderIndex)],
    })

    return scenarios.map(s => ({
      id: s.id,
      title: s.title,
      description: s.description || '',
      emoji: s.emoji || '🎭',
      isPremium: s.isPremium,
      photosCount: s.photosCount,
      videosCount: s.videosCount,
      adultVideosCount: s.adultVideosCount,
      difficultyLevel: s.difficultyLevel,
    }))
  }

  static async getPremiumScenarios(): Promise<ScenarioInfo[]> {
    const scenarios = await db.query.scenariosTable.findMany({
      where: and(
        eq(scenariosTable.isPremium, true),
        eq(scenariosTable.isActive, true),
      ),
      orderBy: (scenarios, { asc }) => [asc(scenarios.orderIndex)],
    })

    return scenarios.map(s => ({
      id: s.id,
      title: s.title,
      description: s.description || '',
      emoji: s.emoji || '⭐',
      isPremium: s.isPremium,
      photosCount: s.photosCount,
      videosCount: s.videosCount,
      adultVideosCount: s.adultVideosCount,
      difficultyLevel: s.difficultyLevel,
    }))
  }

  static async getScenarioById(scenarioId: number): Promise<ScenarioInfo | null> {
    const scenario = await db.query.scenariosTable.findFirst({
      where: eq(scenariosTable.id, scenarioId),
    })

    if (!scenario)
      return null

    return {
      id: scenario.id,
      title: scenario.title,
      description: scenario.description || '',
      emoji: scenario.emoji || '🎭',
      isPremium: scenario.isPremium,
      photosCount: scenario.photosCount,
      videosCount: scenario.videosCount,
      adultVideosCount: scenario.adultVideosCount,
      difficultyLevel: scenario.difficultyLevel,
    }
  }

  static async getUserProgress(telegramId: string, scenarioId: number) {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, telegramId),
    })

    if (!user)
      return null

    const progress = await db.query.userScenarioProgressTable.findFirst({
      where: and(
        eq(userScenarioProgressTable.userId, user.id),
        eq(userScenarioProgressTable.scenarioId, scenarioId),
      ),
    })

    return progress
  }

  static async startScenario(telegramId: string, scenarioId: number) {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, telegramId),
    })

    if (!user)
      return null

    // Check if progress already exists
    const existingProgress = await this.getUserProgress(telegramId, scenarioId)

    if (existingProgress) {
      return existingProgress
    }

    // Create new progress
    const [progress] = await db.insert(userScenarioProgressTable)
      .values({
        userId: user.id,
        scenarioId,
        currentStep: 0,
      })
      .returning()

    return progress
  }

  static async resetScenario(telegramId: string, scenarioId: number) {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, telegramId),
    })

    if (!user)
      return

    await db.delete(userScenarioProgressTable)
      .where(
        and(
          eq(userScenarioProgressTable.userId, user.id),
          eq(userScenarioProgressTable.scenarioId, scenarioId),
        ),
      )

    // Start fresh
    return await this.startScenario(telegramId, scenarioId)
  }

  // ==================== ADMIN CRUD OPERATIONS ====================

  /**
   * Get all scenarios for admin (including inactive)
   */
  static async getAllScenariosAdmin() {
    const scenarios = await db.query.scenariosTable.findMany({
      orderBy: (scenarios, { asc }) => [asc(scenarios.orderIndex), asc(scenarios.id)],
    })
    return scenarios
  }

  /**
   * Get full scenario details by ID for admin
   */
  static async getScenarioByIdAdmin(id: number) {
    const scenario = await db.query.scenariosTable.findFirst({
      where: eq(scenariosTable.id, id),
    })
    return scenario || null
  }

  /**
   * Create a new scenario
   */
  static async createScenario(data: CreateScenarioDto) {
    const [scenario] = await db
      .insert(scenariosTable)
      .values({
        title: data.title,
        description: data.description,
        emoji: data.emoji,
        characterName: data.characterName,
        systemPrompt: data.systemPrompt,
        isPremium: data.isPremium,
        difficultyLevel: data.difficultyLevel,
        photosCount: data.photosCount,
        videosCount: data.videosCount,
        adultVideosCount: data.adultVideosCount,
        categoryId: data.categoryId,
        thumbnailUrl: data.thumbnailUrl,
        messagesRequired: data.messagesRequired || 1,
        orderIndex: data.orderIndex || 0,
        isActive: data.isActive !== undefined ? data.isActive : true,
      })
      .returning()

    return scenario
  }

  /**
   * Update an existing scenario
   */
  static async updateScenario(id: number, data: UpdateScenarioDto) {
    const [scenario] = await db
      .update(scenariosTable)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(scenariosTable.id, id))
      .returning()

    return scenario || null
  }

  /**
   * Delete a scenario
   */
  static async deleteScenario(id: number) {
    await db.delete(scenariosTable).where(eq(scenariosTable.id, id))
    return true
  }

  /**
   * Toggle scenario active status
   */
  static async toggleScenarioStatus(id: number) {
    const scenario = await this.getScenarioByIdAdmin(id)
    if (!scenario)
      return null

    const [updated] = await db
      .update(scenariosTable)
      .set({
        isActive: !scenario.isActive,
        updatedAt: new Date(),
      })
      .where(eq(scenariosTable.id, id))
      .returning()

    return updated
  }

  /**
   * Get scenario statistics for admin
   */
  static async getScenarioStats() {
    const allScenarios = await db.select().from(scenariosTable)

    return {
      total: allScenarios.length,
      active: allScenarios.filter(s => s.isActive).length,
      inactive: allScenarios.filter(s => !s.isActive).length,
      premium: allScenarios.filter(s => s.isPremium).length,
      free: allScenarios.filter(s => !s.isPremium).length,
    }
  }
}
