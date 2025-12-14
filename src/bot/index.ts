import type { Context } from '#root/bot/context.js'
import type { Config } from '#root/config.js'
import type { Logger } from '#root/logger.js'
import type { BotConfig } from 'grammy'
import { adminBroadcastFeature } from '#root/bot/features/admin/broadcast.js'
import { adminFeature } from '#root/bot/features/admin/index.js'
import { adminScenariosFeature } from '#root/bot/features/admin/scenarios.js'
import { adminUsersFeature } from '#root/bot/features/admin/users.js'
import { languageFeature } from '#root/bot/features/language.js'
import { unhandledFeature } from '#root/bot/features/unhandled.js'
import { welcomeFeature } from '#root/bot/features/welcome.js'
import { errorHandler } from '#root/bot/handlers/error.js'
import { i18n } from '#root/bot/i18n.js'
import { checkBannedUser } from '#root/bot/middlewares/check-banned.js'
import { session } from '#root/bot/middlewares/session.js'
import { updateLogger } from '#root/bot/middlewares/update-logger.js'
import { autoChatAction } from '@grammyjs/auto-chat-action'
import { hydrate } from '@grammyjs/hydrate'
import { hydrateReply, parseMode } from '@grammyjs/parse-mode'
import { sequentialize } from '@grammyjs/runner'
import { Bot as TelegramBot } from 'grammy'

interface Dependencies {
  config: Config
  logger: Logger
}

function getSessionKey(ctx: Omit<Context, 'session'>) {
  return ctx.chat?.id.toString()
}

export async function createBot(token: string, dependencies: Dependencies, botConfig?: BotConfig<Context>) {
  const {
    config,
    logger,
  } = dependencies

  const bot = new TelegramBot<Context>(token, botConfig)

  bot.use(async (ctx, next) => {
    ctx.config = config
    ctx.logger = logger.child({
      update_id: ctx.update.update_id,
    })

    await next()
  })

  const protectedBot = bot.errorBoundary(errorHandler)

  // Middlewares
  bot.api.config.use(parseMode('HTML'))

  if (config.isPollingMode)
    protectedBot.use(sequentialize(getSessionKey))
  if (config.isDebug)
    protectedBot.use(updateLogger())
  protectedBot.use(autoChatAction(bot.api))
  protectedBot.use(hydrateReply)
  protectedBot.use(hydrate())
  protectedBot.use(session({
    getSessionKey,
  }))
  protectedBot.use(i18n)

  // Check if user is banned (MUST be before any features)
  protectedBot.use(checkBannedUser())

  // Handlers
  protectedBot.use(welcomeFeature)
  protectedBot.use(adminFeature)
  protectedBot.use(adminScenariosFeature)
  protectedBot.use(adminUsersFeature)
  protectedBot.use(adminBroadcastFeature)
  protectedBot.use(languageFeature)

  // Load dynamic features
  const { menuFeature } = await import('#root/bot/features/menu.js')
  const { onboardingFeature } = await import('#root/bot/features/onboarding.js')
  const { scenariosFeature } = await import('#root/bot/features/scenarios.js')
  const { shopFeature } = await import('#root/bot/features/shop.js')
  const { referralsFeature } = await import('#root/bot/features/referrals.js')
  const { chatFeature } = await import('#root/bot/features/chat.js')

  protectedBot.use(menuFeature)
  protectedBot.use(onboardingFeature)
  protectedBot.use(scenariosFeature)
  protectedBot.use(shopFeature)
  protectedBot.use(referralsFeature)
  protectedBot.use(chatFeature)

  // must be the last handler
  protectedBot.use(unhandledFeature)

  return bot
}

export type Bot = Awaited<ReturnType<typeof createBot>>
