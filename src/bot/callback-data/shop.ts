import { createCallbackData } from 'callback-data'

export const shopActions = createCallbackData('shop', {
  action: String,
  id: Number,
})

export enum ShopAction {
  GET_PREMIUM = 'get_premium',
  BUY_MESSAGES = 'buy_messages',
  SELECT_PREMIUM_PLAN = 'select_premium_plan',
  SELECT_MESSAGE_PACK = 'select_message_pack',
  BACK_SHOP = 'back_shop',
  GO_SHOP = 'go_shop',
}
