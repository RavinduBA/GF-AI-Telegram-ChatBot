import type { Context } from '#root/bot/context.js'
import { createGenderKeyboard } from '#root/bot/features/onboarding.js'
import { logHandle } from '#root/bot/helpers/logging.js'
import { createMainMenuKeyboard, createTermsKeyboard } from '#root/bot/keyboards/start-menu.js'
import { UserService } from '#root/services/user.service.js'
import { Composer } from 'grammy'

const composer = new Composer<Context>()

const feature = composer.chatType('private')

feature.command('start', logHandle('command-start'), async (ctx) => {
  if (!ctx.from)
    return

  // Extract referral code from deep link if present
  const startParam = ctx.match
  const referralCode = startParam && startParam !== '' ? startParam : undefined

  // Find or create user
  const user = await UserService.findOrCreateUser(ctx.from, referralCode)

  // Check if user has accepted terms
  if (!user.termsAccepted) {
    return ctx.reply(
      `<b>${ctx.t('terms-title')}</b>\n\n${ctx.t('terms-text')}`,
      {
        reply_markup: createTermsKeyboard(ctx),
      },
    )
  }

  // Check if user has completed onboarding
  if (!user.onboardingCompleted) {
    return ctx.reply(
      `<b>${ctx.t('onboarding-gender-title')}</b>\n\n${ctx.t('onboarding-gender-subtitle')}`,
      {
        reply_markup: createGenderKeyboard(ctx),
      },
    )
  }

  // Show welcome message with main menu
  return ctx.reply(ctx.t('welcome'), {
    reply_markup: createMainMenuKeyboard(ctx),
  })
})

export { composer as welcomeFeature }
