import type { Context } from '#root/bot/context.js'
import { changeLanguageData } from '#root/bot/callback-data/change-language.js'
import { logHandle } from '#root/bot/helpers/logging.js'
import { i18n } from '#root/bot/i18n.js'
import { createChangeLanguageKeyboard } from '#root/bot/keyboards/change-language.js'
import { UserService } from '#root/services/user.service.js'
import { Composer, InlineKeyboard } from 'grammy'

const composer = new Composer<Context>()

const feature = composer.chatType('private')

feature.command('language', logHandle('command-language'), async (ctx) => {
  return ctx.reply(ctx.t('language-select-title'), {
    reply_markup: await createChangeLanguageKeyboard(ctx),
  })
})

feature.callbackQuery(
  changeLanguageData.filter(),
  logHandle('keyboard-language-select'),
  async (ctx) => {
    if (!ctx.from)
      return

    const { code: languageCode } = changeLanguageData.unpack(
      ctx.callbackQuery.data,
    )

    if (i18n.locales.includes(languageCode)) {
      await ctx.i18n.setLocale(languageCode)
      await UserService.updateLanguage(ctx.from.id.toString(), languageCode)

      return ctx.editMessageText(ctx.t('language-changed'), {
        reply_markup: await createChangeLanguageKeyboard(ctx),
      })
    }
  },
)

// Handle language selection from menu feature (lang: prefix)
feature.callbackQuery(/^lang:(.+)$/, logHandle('keyboard-language-select-menu'), async (ctx) => {
  if (!ctx.from)
    return

  const match = ctx.callbackQuery.data.match(/^lang:(.+)$/)
  const languageCode = match?.[1]

  if (languageCode && i18n.locales.includes(languageCode)) {
    await ctx.i18n.setLocale(languageCode)
    await UserService.updateLanguage(ctx.from.id.toString(), languageCode)

    await ctx.answerCallbackQuery(ctx.t('language-changed'))

    // Show back button to profile
    const keyboard = new InlineKeyboard()
      .text(`↩️ ${ctx.t('btn-back')}`, 'menu:profile:0')

    return ctx.editMessageText(ctx.t('language-changed'), {
      reply_markup: keyboard,
    })
  }
})

export { composer as languageFeature }
