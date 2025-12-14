import type { Context } from '#root/bot/context.js'
import { MenuAction, menuActions } from '#root/bot/callback-data/menu.js'
import { logHandle } from '#root/bot/helpers/logging.js'
import { UserService } from '#root/services/user.service.js'
import { Composer, InlineKeyboard } from 'grammy'

const composer = new Composer<Context>()

const feature = composer.chatType('private')

// Show Referral Program
feature.callbackQuery(
  menuActions.filter({ action: MenuAction.REFERRALS }),
  logHandle('callback-referrals'),
  async (ctx) => {
    if (!ctx.from)
      return

    await ctx.answerCallbackQuery()

    const referralInfo = await UserService.getReferralInfo(ctx.from.id.toString())

    if (!referralInfo) {
      return ctx.answerCallbackQuery('Error loading referral info')
    }

    const botUsername = ctx.me.username
    const referralLink = `https://t.me/${botUsername}?start=${referralInfo.referralCode}`

    const referralText = `<b>🤝 ${ctx.t('referral-title')}</b>\n\n${ctx.t('referral-description')}\n\n<b>${ctx.t('referral-link-label')}</b>\n<code>${referralLink}</code>\n\n${ctx.t('referral-users-invited', { count: referralInfo.usersInvited })}\n${ctx.t('referral-messages-earned', { count: referralInfo.totalMessagesEarned })}\n\n<b>${ctx.t('referral-premium-rewards-title')}</b>\n- ${ctx.t('referral-premium-week', { messages: '150' })}\n- ${ctx.t('referral-premium-2weeks', { messages: '300' })}\n- ${ctx.t('referral-premium-month', { messages: '600' })}\n- ${ctx.t('referral-premium-3months', { messages: '1800' })}\n\n<b>📦 ${ctx.t('referral-pack-rewards-title')}</b>\n- ${ctx.t('referral-pack-30', { messages: '30' })}\n- ${ctx.t('referral-pack-100', { messages: '100' })}\n- ${ctx.t('referral-pack-300', { messages: '300' })}\n- ${ctx.t('referral-pack-800', { messages: '800' })}\n- ${ctx.t('referral-pack-2000', { messages: '2000' })}\n- ${ctx.t('referral-pack-5000', { messages: '5000' })}\n\n<i>${ctx.t('referral-bonus-note')}</i>`

    const keyboard = new InlineKeyboard()
      .text(`↩️ ${ctx.t('btn-back-menu')}`, menuActions.pack({ action: MenuAction.BACK_MENU, id: 0 }))

    return ctx.editMessageText(referralText, {
      reply_markup: keyboard,
    })
  },
)

export { composer as referralsFeature }
