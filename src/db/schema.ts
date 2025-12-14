import { relations } from 'drizzle-orm'
import { boolean, date, integer, jsonb, pgEnum, pgTable, text, timestamp, varchar } from 'drizzle-orm/pg-core'

// Enums
export const subscriptionPlanTypeEnum = pgEnum('subscription_plan_type', ['free', 'premium', 'premium_plus'])
export const transactionStatusEnum = pgEnum('transaction_status', ['pending', 'completed', 'failed', 'refunded'])
export const transactionTypeEnum = pgEnum('transaction_type', ['subscription', 'credits', 'extension', 'message_pack'])
export const contentTypeEnum = pgEnum('content_type', ['text', 'image', 'video', 'audio'])
export const adminRoleEnum = pgEnum('admin_role', ['super_admin', 'admin', 'moderator'])
export const broadcastTargetEnum = pgEnum('broadcast_target', ['all', 'premium', 'non_premium', 'specific'])
export const broadcastStatusEnum = pgEnum('broadcast_status', ['sent', 'failed'])
export const notificationTypeEnum = pgEnum('notification_type', ['day_before', 'expired', 'discount_ending'])
export const genderEnum = pgEnum('gender', ['male', 'female', 'other', 'prefer_not_to_say'])

// Users Table - Store Telegram user information
export const usersTable = pgTable('users', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  telegramId: varchar('telegram_id', { length: 255 }).notNull().unique(),
  username: varchar({ length: 255 }),
  firstName: varchar('first_name', { length: 255 }),
  lastName: varchar('last_name', { length: 255 }),
  languageCode: varchar('language_code', { length: 10 }).notNull().default('en'),
  // Onboarding fields
  gender: genderEnum(),
  nickname: varchar({ length: 100 }),
  termsAccepted: boolean('terms_accepted').notNull().default(false),
  termsAcceptedAt: timestamp('terms_accepted_at'),
  onboardingCompleted: boolean('onboarding_completed').notNull().default(false),
  // Status fields
  isActive: boolean('is_active').notNull().default(true),
  isBlocked: boolean('is_blocked').notNull().default(false),
  isBanned: boolean('is_banned').notNull().default(false),
  bannedAt: timestamp('banned_at'),
  bannedReason: text('banned_reason'),
  lastActiveAt: timestamp('last_active_at').notNull().defaultNow(),
  // UTM tracking
  utmSource: varchar('utm_source', { length: 255 }),
  utmLinkId: integer('utm_link_id'),
  // Referral tracking
  referredBy: integer('referred_by'),
  referralCode: varchar('referral_code', { length: 50 }).unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// Admins Table - Admin user management
export const adminsTable = pgTable('admins', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }).unique(),
  role: adminRoleEnum().notNull().default('moderator'),
  permissions: jsonb().default({}),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// Subscription Plans Table - Define available subscription tiers
export const subscriptionPlansTable = pgTable('subscription_plans', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 100 }).notNull(),
  planType: subscriptionPlanTypeEnum('plan_type').notNull(),
  price: integer().notNull().default(0),
  currency: varchar({ length: 10 }).notNull().default('USD'),
  durationDays: integer('duration_days').notNull(),
  messagesIncluded: integer('messages_included').notNull().default(0),
  weeklyMessageAllocation: integer('weekly_message_allocation').notNull().default(200),
  features: jsonb().default([]),
  isActive: boolean('is_active').notNull().default(true),
  orderIndex: integer('order_index').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// Subscriptions Table - Track user subscriptions
export const subscriptionsTable = pgTable('subscriptions', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  planId: integer('plan_id').notNull().references(() => subscriptionPlansTable.id),
  startedAt: timestamp('started_at').notNull().defaultNow(),
  expiresAt: timestamp('expires_at').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  autoRenew: boolean('auto_renew').notNull().default(false),
  // Renewal tracking
  isRenewal: boolean('is_renewal').notNull().default(false),
  originalPrice: integer('original_price').notNull(),
  discountApplied: integer('discount_applied').notNull().default(0),
  promoCodeId: integer('promo_code_id'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// Premium Notifications Table - Track expiry notifications
export const premiumNotificationsTable = pgTable('premium_notifications', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  subscriptionId: integer('subscription_id').notNull().references(() => subscriptionsTable.id, { onDelete: 'cascade' }),
  notificationType: notificationTypeEnum('notification_type').notNull(),
  sentAt: timestamp('sent_at').notNull().defaultNow(),
  scheduledFor: timestamp('scheduled_for'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Message Credits Table - Track user message balance
export const messageCreditsTable = pgTable('message_credits', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }).unique(),
  creditsRemaining: integer('credits_remaining').notNull().default(0),
  totalCreditsPurchased: integer('total_credits_purchased').notNull().default(0),
  freeCreditsUsed: integer('free_credits_used').notNull().default(0),
  paidCreditsUsed: integer('paid_credits_used').notNull().default(0),
  weeklyCreditsRemaining: integer('weekly_credits_remaining').notNull().default(0),
  lastWeeklyReset: timestamp('last_weekly_reset'),
  lastUpdated: timestamp('last_updated').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Weekly Message Resets Table - Track weekly message allocations
export const weeklyMessageResetsTable = pgTable('weekly_message_resets', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  weekStartDate: date('week_start_date').notNull(),
  messagesAllocated: integer('messages_allocated').notNull(),
  messagesUsed: integer('messages_used').notNull().default(0),
  resetAt: timestamp('reset_at').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Message Packs Table - Available message pack offerings
export const messagePacksTable = pgTable('message_packs', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  quantity: integer().notNull(),
  price: integer().notNull(),
  currency: varchar({ length: 10 }).notNull().default('USD'),
  discountPercentage: integer('discount_percentage').notNull().default(0),
  premiumDiscountPercentage: integer('premium_discount_percentage').notNull().default(10),
  isActive: boolean('is_active').notNull().default(true),
  orderIndex: integer('order_index').notNull().default(0),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// Transactions Table - Payment and purchase history
export const transactionsTable = pgTable('transactions', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  transactionType: transactionTypeEnum('transaction_type').notNull(),
  amount: integer().notNull(),
  currency: varchar({ length: 10 }).notNull().default('USD'),
  status: transactionStatusEnum().notNull().default('pending'),
  paymentProvider: varchar('payment_provider', { length: 50 }),
  providerTransactionId: varchar('provider_transaction_id', { length: 255 }).unique(),
  promoCode: varchar('promo_code', { length: 50 }),
  isRefunded: boolean('is_refunded').notNull().default(false),
  refundedAt: timestamp('refunded_at'),
  refundReason: text('refund_reason'),
  metadata: jsonb().default({}),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// Message Pack Purchases Table - Track message pack purchases
export const messagePackPurchasesTable = pgTable('message_pack_purchases', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  messagePackId: integer('message_pack_id').notNull().references(() => messagePacksTable.id),
  quantity: integer().notNull(),
  pricePaid: integer('price_paid').notNull(),
  transactionId: integer('transaction_id').references(() => transactionsTable.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Scenario Categories Table - Organize scenarios into categories
export const scenarioCategoriesTable = pgTable('scenario_categories', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  emoji: varchar({ length: 10 }),
  orderIndex: integer('order_index').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// Scenarios Table - Chat/story scenarios (with AI prompts)
export const scenariosTable = pgTable('scenarios', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  categoryId: integer('category_id').references(() => scenarioCategoriesTable.id, { onDelete: 'set null' }),
  title: varchar({ length: 255 }).notNull(),
  description: text(),
  thumbnailUrl: varchar('thumbnail_url', { length: 500 }),
  emoji: varchar({ length: 10 }),

  // AI Configuration (moved from scenario_steps)
  characterName: varchar('character_name', { length: 255 }).notNull().default('AI Assistant'),
  systemPrompt: text('system_prompt').notNull().default('You are a helpful AI assistant.'), // Character personality & rules

  isPremium: boolean('is_premium').notNull().default(false),
  messagesRequired: integer('messages_required').notNull().default(1),
  difficultyLevel: integer('difficulty_level').notNull().default(1),
  photosCount: integer('photos_count').notNull().default(0),
  videosCount: integer('videos_count').notNull().default(0),
  adultVideosCount: integer('adult_videos_count').notNull().default(0),
  orderIndex: integer('order_index').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// Content Table - Individual content pieces within scenarios
export const contentTable = pgTable('content', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  scenarioId: integer('scenario_id').notNull().references(() => scenariosTable.id, { onDelete: 'cascade' }),
  contentType: contentTypeEnum('content_type').notNull(),
  contentUrl: varchar('content_url', { length: 500 }),
  contentText: text('content_text'),
  stepNumber: integer('step_number').notNull(),
  isPremium: boolean('is_premium').notNull().default(false),
  metadata: jsonb().default({}),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// User Scenario Progress Table - Track user progress in scenarios
export const userScenarioProgressTable = pgTable('user_scenario_progress', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  scenarioId: integer('scenario_id').notNull().references(() => scenariosTable.id, { onDelete: 'cascade' }),
  currentStep: integer('current_step').notNull().default(0),
  isCompleted: boolean('is_completed').notNull().default(false),
  lastInteractionAt: timestamp('last_interaction_at').notNull().defaultNow(),
  startedAt: timestamp('started_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Messages Table - Track message usage for analytics
export const messagesTable = pgTable('messages', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  scenarioId: integer('scenario_id').references(() => scenariosTable.id, { onDelete: 'set null' }),
  messageType: varchar('message_type', { length: 20 }).notNull(),
  creditsUsed: integer('credits_used').notNull().default(1),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// User Activity Stats Table - Track user activity and engagement
export const userActivityStatsTable = pgTable('user_activity_stats', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }).unique(),
  dialoguesStarted: integer('dialogues_started').notNull().default(0),
  messagesSent: integer('messages_sent').notNull().default(0),
  uniquePhotosReceived: integer('unique_photos_received').notNull().default(0),
  uniqueVideosReceived: integer('unique_videos_received').notNull().default(0),
  lastUpdated: timestamp('last_updated').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Referrals Table - Track referral relationships
export const referralsTable = pgTable('referrals', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  referrerId: integer('referrer_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  referredUserId: integer('referred_user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  bonusMessagesEarned: integer('bonus_messages_earned').notNull().default(0),
  hasPurchased: boolean('has_purchased').notNull().default(false),
  firstPurchaseAt: timestamp('first_purchase_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// Promo Codes Table - Promotional discount codes
export const promoCodesTable = pgTable('promo_codes', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  code: varchar({ length: 50 }).notNull().unique(),
  discountPercentage: integer('discount_percentage').notNull(),
  durationDays: integer('duration_days').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  usageLimit: integer('usage_limit'),
  usageCount: integer('usage_count').notNull().default(0),
  expiresAt: timestamp('expires_at'),
  createdBy: integer('created_by').references(() => adminsTable.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// Promo Usage Table - Track promo code usage
export const promoUsageTable = pgTable('promo_usage', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  promoCodeId: integer('promo_code_id').notNull().references(() => promoCodesTable.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  subscriptionId: integer('subscription_id').references(() => subscriptionsTable.id),
  usedAt: timestamp('used_at').notNull().defaultNow(),
})

// Promo Links Table - Promotional deep links with message bonuses
export const promoLinksTable = pgTable('promo_links', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  code: varchar({ length: 50 }).notNull().unique(),
  bonusMessages: integer('bonus_messages').notNull(),
  activationCount: integer('activation_count').notNull().default(0),
  usageLimit: integer('usage_limit'),
  expiresAt: timestamp('expires_at'),
  isActive: boolean('is_active').notNull().default(true),
  createdBy: integer('created_by').references(() => adminsTable.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// UTM Links Table - UTM tracking links for marketing campaigns
export const utmLinksTable = pgTable('utm_links', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  uniqueCode: varchar('unique_code', { length: 50 }).notNull().unique(),
  platform: varchar({ length: 100 }).notNull(),
  additionalInfo: text('additional_info'),
  clickCount: integer('click_count').notNull().default(0),
  conversionCount: integer('conversion_count').notNull().default(0),
  adminId: integer('admin_id').references(() => adminsTable.id),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// UTM Clicks Table - Track individual UTM link clicks
export const utmClicksTable = pgTable('utm_clicks', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  utmLinkId: integer('utm_link_id').notNull().references(() => utmLinksTable.id, { onDelete: 'cascade' }),
  userId: integer('user_id').references(() => usersTable.id, { onDelete: 'set null' }),
  clickedAt: timestamp('clicked_at').notNull().defaultNow(),
  convertedToUser: boolean('converted_to_user').notNull().default(false),
})

// Broadcasts Table - Track broadcast messages
export const broadcastsTable = pgTable('broadcasts', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  adminId: integer('admin_id').notNull().references(() => adminsTable.id),
  targetAudience: broadcastTargetEnum('target_audience').notNull(),
  messageText: text('message_text').notNull(),
  messagePhoto: varchar('message_photo', { length: 500 }),
  isPinned: boolean('is_pinned').notNull().default(false),
  sentCount: integer('sent_count').notNull().default(0),
  failedCount: integer('failed_count').notNull().default(0),
  specificUserIds: jsonb('specific_user_ids'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
})

// Broadcast Recipients Table - Track individual broadcast deliveries
export const broadcastRecipientsTable = pgTable('broadcast_recipients', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  broadcastId: integer('broadcast_id').notNull().references(() => broadcastsTable.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  status: broadcastStatusEnum().notNull(),
  sentAt: timestamp('sent_at').notNull().defaultNow(),
  errorMessage: text('error_message'),
})

// ========================================
// AI CHAT SYSTEM TABLES
// ========================================

// Conversations Table - Track active chat sessions
export const conversationsTable = pgTable('conversations', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  scenarioId: integer('scenario_id').notNull().references(() => scenariosTable.id, { onDelete: 'cascade' }),
  userScenarioProgressId: integer('user_scenario_progress_id').notNull().references(() => userScenarioProgressTable.id, { onDelete: 'cascade' }),

  messageCount: integer('message_count').notNull().default(0),

  isActive: boolean('is_active').notNull().default(true),
  startedAt: timestamp('started_at').notNull().defaultNow(),
  lastMessageAt: timestamp('last_message_at'),
  endedAt: timestamp('ended_at'),

  // Metadata (character name, mood, etc.)
  metadata: jsonb().default({}),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// Chat Messages Table - Store every message in conversations
export const chatMessagesTable = pgTable('chat_messages', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  conversationId: integer('conversation_id').notNull().references(() => conversationsTable.id, { onDelete: 'cascade' }),

  role: varchar({ length: 20 }).notNull(), // 'user', 'assistant', 'system'
  content: text().notNull(),

  tokens: integer(), // Token count for tracking

  // Metadata (sentiment, progress score, etc.)
  metadata: jsonb().default({}),

  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// User Unlocked Content Table - Track what content user has seen
export const userUnlockedContentTable = pgTable('user_unlocked_content', {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  userId: integer('user_id').notNull().references(() => usersTable.id, { onDelete: 'cascade' }),
  contentId: integer('content_id').notNull().references(() => contentTable.id, { onDelete: 'cascade' }),
  scenarioId: integer('scenario_id').notNull().references(() => scenariosTable.id, { onDelete: 'cascade' }),
  conversationId: integer('conversation_id').references(() => conversationsTable.id, { onDelete: 'set null' }),

  unlockedAt: timestamp('unlocked_at').notNull().defaultNow(),
  messageId: integer('message_id').references(() => chatMessagesTable.id, { onDelete: 'set null' }), // Which message triggered unlock
})

// Relations
export const usersRelations = relations(usersTable, ({ one, many }) => ({
  messageCredits: one(messageCreditsTable, {
    fields: [usersTable.id],
    references: [messageCreditsTable.userId],
  }),
  activityStats: one(userActivityStatsTable, {
    fields: [usersTable.id],
    references: [userActivityStatsTable.userId],
  }),
  admin: one(adminsTable, {
    fields: [usersTable.id],
    references: [adminsTable.userId],
  }),
  subscriptions: many(subscriptionsTable),
  scenarioProgress: many(userScenarioProgressTable),
  transactions: many(transactionsTable),
  messages: many(messagesTable),
  referralsGiven: many(referralsTable, { relationName: 'referrer' }),
  referralsReceived: many(referralsTable, { relationName: 'referred' }),
  weeklyResets: many(weeklyMessageResetsTable),
  messagePackPurchases: many(messagePackPurchasesTable),
  promoUsages: many(promoUsageTable),
  utmClicks: many(utmClicksTable),
  broadcastsReceived: many(broadcastRecipientsTable),
  conversations: many(conversationsTable),
  unlockedContent: many(userUnlockedContentTable),
}))

export const adminsRelations = relations(adminsTable, ({ one, many }) => ({
  user: one(usersTable, {
    fields: [adminsTable.userId],
    references: [usersTable.id],
  }),
  broadcasts: many(broadcastsTable),
  promoCodesCreated: many(promoCodesTable),
  promoLinksCreated: many(promoLinksTable),
  utmLinks: many(utmLinksTable),
}))

export const subscriptionPlansRelations = relations(subscriptionPlansTable, ({ many }) => ({
  subscriptions: many(subscriptionsTable),
}))

export const subscriptionsRelations = relations(subscriptionsTable, ({ one, many }) => ({
  user: one(usersTable, {
    fields: [subscriptionsTable.userId],
    references: [usersTable.id],
  }),
  plan: one(subscriptionPlansTable, {
    fields: [subscriptionsTable.planId],
    references: [subscriptionPlansTable.id],
  }),
  promoCode: one(promoCodesTable, {
    fields: [subscriptionsTable.promoCodeId],
    references: [promoCodesTable.id],
  }),
  notifications: many(premiumNotificationsTable),
  promoUsages: many(promoUsageTable),
}))

export const premiumNotificationsRelations = relations(premiumNotificationsTable, ({ one }) => ({
  subscription: one(subscriptionsTable, {
    fields: [premiumNotificationsTable.subscriptionId],
    references: [subscriptionsTable.id],
  }),
}))

export const messageCreditsRelations = relations(messageCreditsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [messageCreditsTable.userId],
    references: [usersTable.id],
  }),
}))

export const weeklyMessageResetsRelations = relations(weeklyMessageResetsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [weeklyMessageResetsTable.userId],
    references: [usersTable.id],
  }),
}))

export const messagePacksRelations = relations(messagePacksTable, ({ many }) => ({
  purchases: many(messagePackPurchasesTable),
}))

export const messagePackPurchasesRelations = relations(messagePackPurchasesTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [messagePackPurchasesTable.userId],
    references: [usersTable.id],
  }),
  messagePack: one(messagePacksTable, {
    fields: [messagePackPurchasesTable.messagePackId],
    references: [messagePacksTable.id],
  }),
  transaction: one(transactionsTable, {
    fields: [messagePackPurchasesTable.transactionId],
    references: [transactionsTable.id],
  }),
}))

export const scenarioCategoriesRelations = relations(scenarioCategoriesTable, ({ many }) => ({
  scenarios: many(scenariosTable),
}))

export const scenariosRelations = relations(scenariosTable, ({ one, many }) => ({
  category: one(scenarioCategoriesTable, {
    fields: [scenariosTable.categoryId],
    references: [scenarioCategoriesTable.id],
  }),
  content: many(contentTable),
  userProgress: many(userScenarioProgressTable),
  messages: many(messagesTable),
  conversations: many(conversationsTable),
  userUnlockedContent: many(userUnlockedContentTable),
}))

export const contentRelations = relations(contentTable, ({ one }) => ({
  scenario: one(scenariosTable, {
    fields: [contentTable.scenarioId],
    references: [scenariosTable.id],
  }),
}))

export const userScenarioProgressRelations = relations(userScenarioProgressTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [userScenarioProgressTable.userId],
    references: [usersTable.id],
  }),
  scenario: one(scenariosTable, {
    fields: [userScenarioProgressTable.scenarioId],
    references: [scenariosTable.id],
  }),
}))

export const transactionsRelations = relations(transactionsTable, ({ one, many }) => ({
  user: one(usersTable, {
    fields: [transactionsTable.userId],
    references: [usersTable.id],
  }),
  messagePackPurchases: many(messagePackPurchasesTable),
}))

export const messagesRelations = relations(messagesTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [messagesTable.userId],
    references: [usersTable.id],
  }),
  scenario: one(scenariosTable, {
    fields: [messagesTable.scenarioId],
    references: [scenariosTable.id],
  }),
}))

export const userActivityStatsRelations = relations(userActivityStatsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [userActivityStatsTable.userId],
    references: [usersTable.id],
  }),
}))

export const referralsRelations = relations(referralsTable, ({ one }) => ({
  referrer: one(usersTable, {
    fields: [referralsTable.referrerId],
    references: [usersTable.id],
    relationName: 'referrer',
  }),
  referredUser: one(usersTable, {
    fields: [referralsTable.referredUserId],
    references: [usersTable.id],
    relationName: 'referred',
  }),
}))

export const promoCodesRelations = relations(promoCodesTable, ({ one, many }) => ({
  createdBy: one(adminsTable, {
    fields: [promoCodesTable.createdBy],
    references: [adminsTable.id],
  }),
  usages: many(promoUsageTable),
  subscriptions: many(subscriptionsTable),
}))

export const promoUsageRelations = relations(promoUsageTable, ({ one }) => ({
  promoCode: one(promoCodesTable, {
    fields: [promoUsageTable.promoCodeId],
    references: [promoCodesTable.id],
  }),
  user: one(usersTable, {
    fields: [promoUsageTable.userId],
    references: [usersTable.id],
  }),
  subscription: one(subscriptionsTable, {
    fields: [promoUsageTable.subscriptionId],
    references: [subscriptionsTable.id],
  }),
}))

export const promoLinksRelations = relations(promoLinksTable, ({ one }) => ({
  createdBy: one(adminsTable, {
    fields: [promoLinksTable.createdBy],
    references: [adminsTable.id],
  }),
}))

export const utmLinksRelations = relations(utmLinksTable, ({ one, many }) => ({
  admin: one(adminsTable, {
    fields: [utmLinksTable.adminId],
    references: [adminsTable.id],
  }),
  clicks: many(utmClicksTable),
}))

export const utmClicksRelations = relations(utmClicksTable, ({ one }) => ({
  utmLink: one(utmLinksTable, {
    fields: [utmClicksTable.utmLinkId],
    references: [utmLinksTable.id],
  }),
  user: one(usersTable, {
    fields: [utmClicksTable.userId],
    references: [usersTable.id],
  }),
}))

export const broadcastsRelations = relations(broadcastsTable, ({ one, many }) => ({
  admin: one(adminsTable, {
    fields: [broadcastsTable.adminId],
    references: [adminsTable.id],
  }),
  recipients: many(broadcastRecipientsTable),
}))

export const broadcastRecipientsRelations = relations(broadcastRecipientsTable, ({ one }) => ({
  broadcast: one(broadcastsTable, {
    fields: [broadcastRecipientsTable.broadcastId],
    references: [broadcastsTable.id],
  }),
  user: one(usersTable, {
    fields: [broadcastRecipientsTable.userId],
    references: [usersTable.id],
  }),
}))

// AI Chat System Relations
export const conversationsRelations = relations(conversationsTable, ({ one, many }) => ({
  user: one(usersTable, {
    fields: [conversationsTable.userId],
    references: [usersTable.id],
  }),
  scenario: one(scenariosTable, {
    fields: [conversationsTable.scenarioId],
    references: [scenariosTable.id],
  }),
  userScenarioProgress: one(userScenarioProgressTable, {
    fields: [conversationsTable.userScenarioProgressId],
    references: [userScenarioProgressTable.id],
  }),
  messages: many(chatMessagesTable),
  unlockedContent: many(userUnlockedContentTable),
}))

export const chatMessagesRelations = relations(chatMessagesTable, ({ one, many }) => ({
  conversation: one(conversationsTable, {
    fields: [chatMessagesTable.conversationId],
    references: [conversationsTable.id],
  }),
  unlockedContent: many(userUnlockedContentTable),
}))

export const userUnlockedContentRelations = relations(userUnlockedContentTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [userUnlockedContentTable.userId],
    references: [usersTable.id],
  }),
  content: one(contentTable, {
    fields: [userUnlockedContentTable.contentId],
    references: [contentTable.id],
  }),
  scenario: one(scenariosTable, {
    fields: [userUnlockedContentTable.scenarioId],
    references: [scenariosTable.id],
  }),
  conversation: one(conversationsTable, {
    fields: [userUnlockedContentTable.conversationId],
    references: [conversationsTable.id],
  }),
  message: one(chatMessagesTable, {
    fields: [userUnlockedContentTable.messageId],
    references: [chatMessagesTable.id],
  }),
}))

// Type exports for use in services
export type User = typeof usersTable.$inferSelect
export type Scenario = typeof scenariosTable.$inferSelect
export type Conversation = typeof conversationsTable.$inferSelect
export type ChatMessage = typeof chatMessagesTable.$inferSelect
export type UserUnlockedContent = typeof userUnlockedContentTable.$inferSelect
