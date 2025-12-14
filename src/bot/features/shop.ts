import type { Context } from '#root/bot/context.js'
import { MenuAction, menuActions } from '#root/bot/callback-data/menu.js'
import { ShopAction, shopActions } from '#root/bot/callback-data/shop.js'
import { logHandle } from '#root/bot/helpers/logging.js'
import { UserService } from '#root/services/user.service.js'
import { Composer, InlineKeyboard } from 'grammy'

const composer = new Composer<Context>()

const feature = composer.chatType('private')

// Show Shop Menu
feature.callbackQuery(
  menuActions.filter({ action: MenuAction.SHOP }),
  logHandle('callback-shop'),
  async (ctx) => {
    await ctx.answerCallbackQuery()

    const shopText = `<b>💎 ${ctx.t('shop-title')}</b>\n\n${ctx.t('shop-description')}`

    const keyboard = new InlineKeyboard()
      .text(`⭐ ${ctx.t('btn-get-premium')}`, shopActions.pack({ action: ShopAction.GET_PREMIUM, id: 0 }))
      .row()
      .text(`📦 ${ctx.t('btn-buy-messages')}`, shopActions.pack({ action: ShopAction.BUY_MESSAGES, id: 0 }))
      .row()
      .text(`↩️ ${ctx.t('btn-back-menu')}`, menuActions.pack({ action: MenuAction.BACK_MENU, id: 0 }))

    return ctx.editMessageText(shopText, {
      reply_markup: keyboard,
    })
  },
)

// Show Premium Plans
feature.callbackQuery(
  shopActions.filter({ action: ShopAction.GET_PREMIUM }),
  logHandle('callback-get-premium'),
  async (ctx) => {
    await ctx.answerCallbackQuery()

    const premiumText = `<b>✨ ${ctx.t('premium-title')}</b>\n\n${ctx.t('premium-benefits')}`

    const keyboard = new InlineKeyboard()
      .text(`⭐ ${ctx.t('premium-week', { price: '319⭐' })}`, shopActions.pack({ action: ShopAction.SELECT_PREMIUM_PLAN, id: 1 }))
      .row()
      .text(`⭐ ${ctx.t('premium-2weeks', { price: '539⭐', discount: '16' })}`, shopActions.pack({ action: ShopAction.SELECT_PREMIUM_PLAN, id: 2 }))
      .row()
      .text(`⭐ ${ctx.t('premium-month', { price: '979⭐', discount: '28' })}`, shopActions.pack({ action: ShopAction.SELECT_PREMIUM_PLAN, id: 3 }))
      .row()
      .text(`⭐ ${ctx.t('premium-3months', { price: '2189⭐', discount: '47' })}`, shopActions.pack({ action: ShopAction.SELECT_PREMIUM_PLAN, id: 4 }))
      .row()
      .text(`↩️ ${ctx.t('btn-back-shop')}`, menuActions.pack({ action: MenuAction.SHOP, id: 0 }))

    return ctx.editMessageText(premiumText, {
      reply_markup: keyboard,
    })
  },
)

// Show Message Packs
feature.callbackQuery(
  shopActions.filter({ action: ShopAction.BUY_MESSAGES }),
  logHandle('callback-buy-messages'),
  async (ctx) => {
    if (!ctx.from)
      return

    await ctx.answerCallbackQuery()

    const isPremium = await UserService.isPremiumUser(ctx.from.id.toString())

    let messagesText = `<b>📦 ${ctx.t('messages-title')}</b>\n\n${ctx.t('messages-subtitle')}`

    if (!isPremium) {
      messagesText += `\n\n💡 ${ctx.t('messages-premium-discount')}`
    }

    const keyboard = new InlineKeyboard()
      .text(`⭐ ${ctx.t('pack-30', { price: isPremium ? '53⭐' : '59⭐' })}`, shopActions.pack({ action: ShopAction.SELECT_MESSAGE_PACK, id: 1 }))
      .row()
      .text(`⭐ ${ctx.t('pack-100', { price: isPremium ? '169⭐' : '188⭐', discount: '6' })}`, shopActions.pack({ action: ShopAction.SELECT_MESSAGE_PACK, id: 2 }))
      .row()
      .text(`⭐ ${ctx.t('pack-300', { price: isPremium ? '493⭐' : '548⭐', discount: '8' })}`, shopActions.pack({ action: ShopAction.SELECT_MESSAGE_PACK, id: 3 }))
      .row()
      .text(`⭐ ${ctx.t('pack-800', { price: isPremium ? '1153⭐' : '1281⭐', discount: '20' })}`, shopActions.pack({ action: ShopAction.SELECT_MESSAGE_PACK, id: 4 }))
      .row()
      .text(`⭐ ${ctx.t('pack-2000', { price: isPremium ? '2519⭐' : '2799⭐', discount: '30' })}`, shopActions.pack({ action: ShopAction.SELECT_MESSAGE_PACK, id: 5 }))
      .row()
      .text(`⭐ ${ctx.t('pack-5000', { price: isPremium ? '5379⭐' : '5977⭐', discount: '40' })}`, shopActions.pack({ action: ShopAction.SELECT_MESSAGE_PACK, id: 6 }))
      .row()
      .text(`↩️ ${ctx.t('btn-back-shop')}`, menuActions.pack({ action: MenuAction.SHOP, id: 0 }))

    return ctx.editMessageText(messagesText, {
      reply_markup: keyboard,
    })
  },
)

// Handle Premium Plan Selection (placeholder for payment integration)
feature.callbackQuery(
  shopActions.filter({ action: ShopAction.SELECT_PREMIUM_PLAN }),
  logHandle('callback-select-premium-plan'),
  async (ctx) => {
    await ctx.answerCallbackQuery('Payment integration coming soon! 💳')

    // In production, this would integrate with Telegram Stars or payment provider
    // For now, just show a message
    await ctx.reply('Payment feature will be integrated with Telegram Stars or your preferred payment provider.')
  },
)

// Handle Message Pack Selection (placeholder for payment integration)
feature.callbackQuery(
  shopActions.filter({ action: ShopAction.SELECT_MESSAGE_PACK }),
  logHandle('callback-select-message-pack'),
  async (ctx) => {
    await ctx.answerCallbackQuery('Payment integration coming soon! 💳')

    // In production, this would integrate with Telegram Stars or payment provider
    await ctx.reply('Payment feature will be integrated with Telegram Stars or your preferred payment provider.')
  },
)

export { composer as shopFeature }
