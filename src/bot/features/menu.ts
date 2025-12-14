import type { Context } from '#root/bot/context.js'
import { MenuAction, menuActions } from '#root/bot/callback-data/menu.js'
import { createGenderKeyboard } from '#root/bot/features/onboarding.js'
import { logHandle } from '#root/bot/helpers/logging.js'
import { createMainMenuKeyboard } from '#root/bot/keyboards/start-menu.js'
import { UserService } from '#root/services/user.service.js'
import { Composer, InlineKeyboard } from 'grammy'

const composer = new Composer<Context>()

const feature = composer.chatType('private')

// Accept Terms
feature.callbackQuery(
  menuActions.filter({ action: MenuAction.ACCEPT_TERMS }),
  logHandle('callback-accept-terms'),
  async (ctx) => {
    if (!ctx.from)
      return

    await UserService.acceptTerms(ctx.from.id.toString())

    await ctx.answerCallbackQuery()

    // Start onboarding: Show gender selection
    return ctx.editMessageText(
      `<b>${ctx.t('onboarding-gender-title')}</b>\n\n${ctx.t('onboarding-gender-subtitle')}`,
      {
        reply_markup: createGenderKeyboard(ctx),
      },
    )
  },
)

// Profile
feature.callbackQuery(
  menuActions.filter({ action: MenuAction.PROFILE }),
  logHandle('callback-profile'),
  async (ctx) => {
    if (!ctx.from)
      return

    await ctx.answerCallbackQuery()

    const stats = await UserService.getUserStats(ctx.from.id.toString())
    const credits = await UserService.getMessageCredits(ctx.from.id.toString())
    const isPremium = await UserService.isPremiumUser(ctx.from.id.toString())

    const statusText = isPremium ? ctx.t('profile-status-premium') : ctx.t('profile-status-standard')
    const statusEmoji = isPremium ? '🌟' : '🍀'

    const totalCredits = credits.creditsRemaining + credits.weeklyCreditsRemaining

    const profileText = `<b>👤 ${ctx.t('profile-title')}</b>\n\n${statusText} ${statusEmoji}\n${ctx.t('profile-message-balance', { balance: totalCredits })}\n\n<b>📊 ${ctx.t('profile-activity-title')}</b>\n- ${ctx.t('profile-dialogues-started', { count: stats.dialoguesStarted })}\n- ${ctx.t('profile-messages-sent', { count: stats.messagesSent })}\n- ${ctx.t('profile-photos-received', { count: stats.uniquePhotosReceived })}`

    const keyboard = new InlineKeyboard()

    if (!isPremium) {
      keyboard.text(`✨ ${ctx.t('btn-upgrade-premium')}`, menuActions.pack({ action: MenuAction.UPGRADE_PREMIUM, id: 0 })).row()
    }

    keyboard
      .text(`🌐 ${ctx.t('btn-change-language')}`, menuActions.pack({ action: MenuAction.CHANGE_LANGUAGE, id: 0 }))
      .row()
      .text(`↩️ ${ctx.t('btn-back-menu')}`, menuActions.pack({ action: MenuAction.BACK_MENU, id: 0 }))

    return ctx.editMessageText(profileText, {
      reply_markup: keyboard,
    })
  },
)

// Upgrade to Premium (redirect to shop)
feature.callbackQuery(
  menuActions.filter({ action: MenuAction.UPGRADE_PREMIUM }),
  logHandle('callback-upgrade-premium'),
  async (ctx) => {
    await ctx.answerCallbackQuery()

    // Show shop premium plans
    const shopText = `<b>✨ ${ctx.t('premium-title')}</b>\n\n${ctx.t('premium-benefits')}`

    const keyboard = new InlineKeyboard()
      .text(`⭐ ${ctx.t('premium-week', { price: '319⭐' })}`, 'shop:select_premium_plan:1')
      .row()
      .text(`⭐ ${ctx.t('premium-2weeks', { price: '539⭐', discount: '16' })}`, 'shop:select_premium_plan:2')
      .row()
      .text(`⭐ ${ctx.t('premium-month', { price: '979⭐', discount: '28' })}`, 'shop:select_premium_plan:3')
      .row()
      .text(`⭐ ${ctx.t('premium-3months', { price: '2189⭐', discount: '47' })}`, 'shop:select_premium_plan:4')
      .row()
      .text(`↩️ ${ctx.t('btn-back-menu')}`, menuActions.pack({ action: MenuAction.BACK_MENU, id: 0 }))

    return ctx.editMessageText(shopText, {
      reply_markup: keyboard,
    })
  },
)

// Change Language
feature.callbackQuery(
  menuActions.filter({ action: MenuAction.CHANGE_LANGUAGE }),
  logHandle('callback-change-language'),
  async (ctx) => {
    await ctx.answerCallbackQuery()

    const languageText = `<b>🌐 ${ctx.t('language-select-title')}</b>\n\n⚠️ ${ctx.t('language-warning')}`

    const keyboard = new InlineKeyboard()
      .text('🇺🇸 English', 'lang:en')
      .text('🇷🇺 Русский', 'lang:ru')
      .row()
      .text('🇪🇸 Español', 'lang:es')
      .text('🇮🇹 Italiano', 'lang:it')
      .row()
      .text('🇫🇷 Français', 'lang:fr')
      .text('🇩🇪 Deutsch', 'lang:de')
      .row()
      .text(`↩️ ${ctx.t('btn-back')}`, menuActions.pack({ action: MenuAction.PROFILE, id: 0 }))

    return ctx.editMessageText(languageText, {
      reply_markup: keyboard,
    })
  },
)

// Back to Menu
feature.callbackQuery(
  menuActions.filter({ action: MenuAction.BACK_MENU }),
  logHandle('callback-back-menu'),
  async (ctx) => {
    await ctx.answerCallbackQuery()

    return ctx.editMessageText(ctx.t('welcome'), {
      reply_markup: createMainMenuKeyboard(ctx),
    })
  },
)

export { composer as menuFeature }
