import type { User } from 'grammy/types'
import { db } from '#root/db/index.js'
import { messageCreditsTable, referralsTable, subscriptionsTable, userActivityStatsTable, usersTable } from '#root/db/schema.js'
import { and, eq, gt, sql } from 'drizzle-orm'

export interface UserData {
  id: number
  telegramId: string
  username?: string
  firstName?: string
  lastName?: string
  languageCode: string
  termsAccepted: boolean
  onboardingCompleted: boolean
  isActive: boolean
  referralCode: string
}

export interface UserStats {
  dialoguesStarted: number
  messagesSent: number
  uniquePhotosReceived: number
  uniqueVideosReceived: number
}

export interface MessageCredits {
  creditsRemaining: number
  weeklyCreditsRemaining: number
}

export class UserService {
  static async findOrCreateUser(telegramUser: User, referralCode?: string): Promise<UserData> {
    const existingUser = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, telegramUser.id.toString()),
    })

    if (existingUser) {
      // Update last active
      await db.update(usersTable)
        .set({ lastActiveAt: new Date() })
        .where(eq(usersTable.telegramId, telegramUser.id.toString()))

      return existingUser as UserData
    }

    // Generate unique referral code
    const newReferralCode = await this.generateUniqueReferralCode(telegramUser.id)

    // Create new user
    const [newUser] = await db.insert(usersTable)
      .values({
        telegramId: telegramUser.id.toString(),
        username: telegramUser.username,
        firstName: telegramUser.first_name,
        lastName: telegramUser.last_name,
        languageCode: telegramUser.language_code || 'en',
        referralCode: newReferralCode,
        utmSource: referralCode,
      })
      .returning()

    // Initialize message credits
    await db.insert(messageCreditsTable).values({
      userId: newUser.id,
      creditsRemaining: 5, // Give 5 free messages to new users
      weeklyCreditsRemaining: 0,
    })

    // Initialize activity stats
    await db.insert(userActivityStatsTable).values({
      userId: newUser.id,
    })

    // If referred by someone, create referral relationship
    if (referralCode) {
      const referrer = await db.query.usersTable.findFirst({
        where: eq(usersTable.referralCode, referralCode),
      })

      if (referrer) {
        await db.insert(referralsTable).values({
          referrerId: referrer.id,
          referredUserId: newUser.id,
        })
      }
    }

    return newUser as UserData
  }

  static async acceptTerms(telegramId: string): Promise<void> {
    await db.update(usersTable)
      .set({
        termsAccepted: true,
        termsAcceptedAt: new Date(),
      })
      .where(eq(usersTable.telegramId, telegramId))
  }

  /**
   * Find user by telegram ID
   */
  static async findByTelegramId(telegramId: string) {
    return await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, telegramId),
    })
  }

  static async getUserStats(telegramId: string): Promise<UserStats> {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, telegramId),
      with: {
        activityStats: true,
      },
    })

    if (!user?.activityStats) {
      return {
        dialoguesStarted: 0,
        messagesSent: 0,
        uniquePhotosReceived: 0,
        uniqueVideosReceived: 0,
      }
    }

    return {
      dialoguesStarted: user.activityStats.dialoguesStarted,
      messagesSent: user.activityStats.messagesSent,
      uniquePhotosReceived: user.activityStats.uniquePhotosReceived,
      uniqueVideosReceived: user.activityStats.uniqueVideosReceived,
    }
  }

  static async getMessageCredits(telegramId: string): Promise<MessageCredits> {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, telegramId),
      with: {
        messageCredits: true,
      },
    })

    if (!user?.messageCredits) {
      return {
        creditsRemaining: 0,
        weeklyCreditsRemaining: 0,
      }
    }

    return {
      creditsRemaining: user.messageCredits.creditsRemaining,
      weeklyCreditsRemaining: user.messageCredits.weeklyCreditsRemaining,
    }
  }

  static async isPremiumUser(telegramId: string): Promise<boolean> {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, telegramId),
    })

    if (!user)
      return false

    const activeSubscription = await db.query.subscriptionsTable.findFirst({
      where: and(
        eq(subscriptionsTable.userId, user.id),
        eq(subscriptionsTable.isActive, true),
        gt(subscriptionsTable.expiresAt, new Date()),
      ),
    })

    return !!activeSubscription
  }

  static async deductMessageCredits(telegramId: string, amount: number): Promise<boolean> {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, telegramId),
      with: {
        messageCredits: true,
      },
    })

    if (!user?.messageCredits)
      return false

    const totalCredits = user.messageCredits.creditsRemaining + user.messageCredits.weeklyCreditsRemaining

    if (totalCredits < amount)
      return false

    // Deduct from weekly credits first, then from regular credits
    let remaining = amount
    let newWeeklyCredits = user.messageCredits.weeklyCreditsRemaining
    let newCredits = user.messageCredits.creditsRemaining

    if (newWeeklyCredits >= remaining) {
      newWeeklyCredits -= remaining
    }
    else {
      remaining -= newWeeklyCredits
      newWeeklyCredits = 0
      newCredits -= remaining
    }

    await db.update(messageCreditsTable)
      .set({
        creditsRemaining: newCredits,
        weeklyCreditsRemaining: newWeeklyCredits,
        lastUpdated: new Date(),
      })
      .where(eq(messageCreditsTable.userId, user.id))

    return true
  }

  static async updateLanguage(telegramId: string, languageCode: string): Promise<void> {
    await db.update(usersTable)
      .set({ languageCode })
      .where(eq(usersTable.telegramId, telegramId))
  }

  static async updateGender(telegramId: string, gender: string): Promise<void> {
    await db.update(usersTable)
      .set({ gender: gender as any })
      .where(eq(usersTable.telegramId, telegramId))
  }

  static async updateNickname(telegramId: string, nickname: string): Promise<void> {
    await db.update(usersTable)
      .set({ nickname })
      .where(eq(usersTable.telegramId, telegramId))
  }

  static async completeOnboarding(telegramId: string): Promise<void> {
    await db.update(usersTable)
      .set({ onboardingCompleted: true })
      .where(eq(usersTable.telegramId, telegramId))
  }

  static async getReferralInfo(telegramId: string) {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, telegramId),
    })

    if (!user)
      return null

    const referrals = await db.query.referralsTable.findMany({
      where: eq(referralsTable.referrerId, user.id),
    })

    const totalMessagesEarned = referrals.reduce(
      (sum, ref) => sum + ref.bonusMessagesEarned,
      0,
    )

    return {
      referralCode: user.referralCode,
      usersInvited: referrals.length,
      totalMessagesEarned,
    }
  }

  private static async generateUniqueReferralCode(telegramId: number): Promise<string> {
    const base = telegramId.toString()
    let code = base

    // Check if code exists
    let attempts = 0
    while (attempts < 10) {
      const existing = await db.query.usersTable.findFirst({
        where: eq(usersTable.referralCode, code),
      })

      if (!existing)
        return code

      code = `${base}${Math.floor(Math.random() * 1000)}`
      attempts++
    }

    return `${base}${Date.now()}`
  }

  // ==================== ADMIN METHODS ====================

  /**
   * Get all users with pagination
   */
  static async getAllUsers(offset: number = 0, limit: number = 10) {
    const users = await db.query.usersTable.findMany({
      limit,
      offset,
      orderBy: (users, { desc }) => [desc(users.createdAt)],
    })

    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(usersTable)

    return {
      users,
      total: Number(count),
    }
  }

  /**
   * Get user statistics for admin dashboard
   */
  static async getAllUserStats() {
    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const todayStart = new Date(now.setHours(0, 0, 0, 0))

    const [totalUsers] = await db.select({ count: sql<number>`count(*)` }).from(usersTable)

    const [activeWeek] = await db
      .select({ count: sql<number>`count(*)` })
      .from(usersTable)
      .where(gt(usersTable.lastActiveAt, sevenDaysAgo))

    const [activeMonth] = await db
      .select({ count: sql<number>`count(*)` })
      .from(usersTable)
      .where(gt(usersTable.lastActiveAt, thirtyDaysAgo))

    const [newToday] = await db
      .select({ count: sql<number>`count(*)` })
      .from(usersTable)
      .where(gt(usersTable.createdAt, todayStart))

    const [bannedCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(usersTable)
      .where(eq(usersTable.isBanned, true))

    const [premiumCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(subscriptionsTable)
      .where(gt(subscriptionsTable.expiresAt, now))

    return {
      total: Number(totalUsers.count),
      activeWeek: Number(activeWeek.count),
      activeMonth: Number(activeMonth.count),
      newToday: Number(newToday.count),
      banned: Number(bannedCount.count),
      premium: Number(premiumCount.count),
    }
  }

  /**
   * Get detailed user information by telegram ID
   */
  static async getUserDetails(telegramId: string) {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.telegramId, telegramId),
      with: {
        subscriptions: {
          orderBy: (subs, { desc }) => [desc(subs.createdAt)],
          limit: 1,
        },
      },
    })

    if (!user)
      return null

    // Get user activity stats
    const activityStats = await db.query.userActivityStatsTable.findFirst({
      where: eq(userActivityStatsTable.userId, user.id),
    })

    // Get message credits
    const messageCredits = await db.query.messageCreditsTable.findFirst({
      where: eq(messageCreditsTable.userId, user.id),
    })

    return {
      ...user,
      activityStats,
      messageCredits,
    }
  }

  /**
   * Ban a user
   */
  static async banUser(telegramId: string, reason?: string) {
    await db.update(usersTable)
      .set({
        isBanned: true,
        bannedAt: new Date(),
        bannedReason: reason || 'No reason provided',
        updatedAt: new Date(),
      })
      .where(eq(usersTable.telegramId, telegramId))
  }

  /**
   * Unban a user
   */
  static async unbanUser(telegramId: string) {
    await db.update(usersTable)
      .set({
        isBanned: false,
        bannedAt: null,
        bannedReason: null,
        updatedAt: new Date(),
      })
      .where(eq(usersTable.telegramId, telegramId))
  }

  /**
   * Get all banned users
   */
  static async getBannedUsers(offset: number = 0, limit: number = 10) {
    const users = await db.query.usersTable.findMany({
      where: eq(usersTable.isBanned, true),
      limit,
      offset,
      orderBy: (users, { desc }) => [desc(users.bannedAt)],
    })

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(usersTable)
      .where(eq(usersTable.isBanned, true))

    return {
      users,
      total: Number(count),
    }
  }

  /**
   * Search users by username or telegram ID
   */
  static async searchUsers(query: string) {
    const users = await db.query.usersTable.findMany({
      where: (users, { or, like, eq }) =>
        or(
          like(users.username, `%${query}%`),
          like(users.firstName, `%${query}%`),
          eq(users.telegramId, query),
        ),
      limit: 20,
    })

    return users
  }

  /**
   * Get all telegram IDs for broadcasting
   */
  static async getAllTelegramIds(): Promise<string[]> {
    const users = await db.query.usersTable.findMany({
      where: and(
        eq(usersTable.isActive, true),
        eq(usersTable.isBanned, false),
      ),
      columns: {
        telegramId: true,
      },
    })

    return users.map(u => u.telegramId)
  }

  /**
   * Get users active in last N minutes
   */
  static async getRecentActiveUsers(minutes: number = 10) {
    const cutoffTime = new Date(Date.now() - minutes * 60 * 1000)

    const activeUsers = await db.query.usersTable.findMany({
      where: and(
        gt(usersTable.lastActiveAt, cutoffTime),
        eq(usersTable.isActive, true),
        eq(usersTable.isBanned, false),
      ),
      orderBy: (users, { desc }) => [desc(users.lastActiveAt)],
      columns: {
        telegramId: true,
        username: true,
        firstName: true,
        lastName: true,
        lastActiveAt: true,
      },
    })

    return {
      users: activeUsers,
      count: activeUsers.length,
      timeRange: minutes,
    }
  }
}
