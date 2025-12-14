import type { Context } from '#root/bot/context.js'
import { MenuAction, menuActions } from '#root/bot/callback-data/menu.js'
import { InlineKeyboard } from 'grammy'

export function createMainMenuKeyboard(ctx: Context) {
  const keyboard = new InlineKeyboard()
    .text(`👤 ${ctx.t('btn-profile')}`, menuActions.pack({ action: MenuAction.PROFILE, id: 0 }))
    .text(`🎭 ${ctx.t('btn-scenarios')}`, menuActions.pack({ action: MenuAction.SCENARIOS, id: 0 }))
    .row()
    .text(`💎 ${ctx.t('btn-shop')}`, menuActions.pack({ action: MenuAction.SHOP, id: 0 }))
    .text(`🤝 ${ctx.t('btn-referrals')}`, menuActions.pack({ action: MenuAction.REFERRALS, id: 0 }))

  // Admin panel removed - use admin channel instead

  return keyboard
}

export function createTermsKeyboard(ctx: Context) {
  return new InlineKeyboard()
    .text(`✅ ${ctx.t('terms-accept')}`, menuActions.pack({ action: MenuAction.ACCEPT_TERMS, id: 0 }))
}
