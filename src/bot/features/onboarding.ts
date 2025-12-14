import type { Context } from '#root/bot/context.js'
import { Gender, OnboardingAction, onboardingActions } from '#root/bot/callback-data/onboarding.js'
import { logHandle } from '#root/bot/helpers/logging.js'
import { createMainMenuKeyboard } from '#root/bot/keyboards/start-menu.js'
import { UserService } from '#root/services/user.service.js'
import { Composer, InlineKeyboard } from 'grammy'

const composer = new Composer<Context>()

const feature = composer.chatType('private')

// Show Gender Selection
export function createGenderKeyboard(ctx: Context): InlineKeyboard {
  return new InlineKeyboard()
    .text(ctx.t('onboarding-gender-male'), onboardingActions.pack({ action: OnboardingAction.SELECT_GENDER, value: Gender.MALE }))
    .text(ctx.t('onboarding-gender-female'), onboardingActions.pack({ action: OnboardingAction.SELECT_GENDER, value: Gender.FEMALE }))
    .row()
    .text(ctx.t('onboarding-gender-other'), onboardingActions.pack({ action: OnboardingAction.SELECT_GENDER, value: Gender.OTHER }))
    .row()
    .text(ctx.t('onboarding-gender-skip'), onboardingActions.pack({ action: OnboardingAction.SKIP_GENDER, value: '' }))
}

// Handle Gender Selection
feature.callbackQuery(
  onboardingActions.filter({ action: OnboardingAction.SELECT_GENDER }),
  logHandle('callback-select-gender'),
  async (ctx) => {
    if (!ctx.from)
      return

    await ctx.answerCallbackQuery()

    const { value: gender } = onboardingActions.unpack(ctx.callbackQuery.data)

    // Save gender to database
    await UserService.updateGender(ctx.from.id.toString(), gender as Gender)

    // Show nickname entry
    await ctx.editMessageText(
      `<b>${ctx.t('onboarding-nickname-title')}</b>\n\n${ctx.t('onboarding-nickname-subtitle')}`,
      {
        reply_markup: new InlineKeyboard().text(
          ctx.t('onboarding-nickname-skip'),
          onboardingActions.pack({ action: OnboardingAction.SKIP_NICKNAME, value: '' }),
        ),
      },
    )

    // Set conversation state to wait for nickname
    ctx.session.waitingForNickname = true
  },
)

// Handle Skip Gender
feature.callbackQuery(
  onboardingActions.filter({ action: OnboardingAction.SKIP_GENDER }),
  logHandle('callback-skip-gender'),
  async (ctx) => {
    if (!ctx.from)
      return

    await ctx.answerCallbackQuery()

    // Show nickname entry
    await ctx.editMessageText(
      `<b>${ctx.t('onboarding-nickname-title')}</b>\n\n${ctx.t('onboarding-nickname-subtitle')}`,
      {
        reply_markup: new InlineKeyboard().text(
          ctx.t('onboarding-nickname-skip'),
          onboardingActions.pack({ action: OnboardingAction.SKIP_NICKNAME, value: '' }),
        ),
      },
    )

    // Set conversation state to wait for nickname
    ctx.session.waitingForNickname = true
  },
)

// Handle Skip Nickname
feature.callbackQuery(
  onboardingActions.filter({ action: OnboardingAction.SKIP_NICKNAME }),
  logHandle('callback-skip-nickname'),
  async (ctx) => {
    if (!ctx.from)
      return

    await ctx.answerCallbackQuery()

    // Mark onboarding as completed
    await UserService.completeOnboarding(ctx.from.id.toString())

    // Clear conversation state
    ctx.session.waitingForNickname = false

    // Show welcome message with main menu
    await ctx.editMessageText(`${ctx.t('onboarding-completed')}\n\n${ctx.t('welcome')}`, {
      reply_markup: createMainMenuKeyboard(ctx),
    })
  },
)

// Handle Nickname Text Input
feature.on('message:text', async (ctx, next) => {
  // Check if we're waiting for nickname input
  if (!ctx.session.waitingForNickname) {
    return next()
  }

  if (!ctx.from)
    return

  const nickname = ctx.message.text.trim()

  // Validate nickname (2-30 characters, letters, numbers, spaces, underscores)
  const nicknameRegex = /^[\p{L}\p{N}\s_]{2,30}$/u
  if (!nicknameRegex.test(nickname)) {
    return ctx.reply(ctx.t('onboarding-nickname-invalid'), {
      reply_markup: new InlineKeyboard().text(
        ctx.t('onboarding-nickname-skip'),
        onboardingActions.pack({ action: OnboardingAction.SKIP_NICKNAME, value: '' }),
      ),
    })
  }

  // Save nickname to database
  await UserService.updateNickname(ctx.from.id.toString(), nickname)

  // Mark onboarding as completed
  await UserService.completeOnboarding(ctx.from.id.toString())

  // Clear conversation state
  ctx.session.waitingForNickname = false

  // Show confirmation and welcome message
  await ctx.reply(`${ctx.t('onboarding-nickname-saved', { nickname })}\n\n${ctx.t('onboarding-completed')}\n\n${ctx.t('welcome')}`, {
    reply_markup: createMainMenuKeyboard(ctx),
  })
})

export { composer as onboardingFeature }
