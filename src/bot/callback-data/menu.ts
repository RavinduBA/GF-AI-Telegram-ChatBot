import { createCallbackData } from 'callback-data'

export const menuActions = createCallbackData('menu', {
  action: String,
  id: Number,
})

export enum MenuAction {
  ACCEPT_TERMS = 'accept_terms',
  PROFILE = 'profile',
  SCENARIOS = 'scenarios',
  SHOP = 'shop',
  REFERRALS = 'referrals',
  BACK_MENU = 'back_menu',
  BACK = 'back',
  UPGRADE_PREMIUM = 'upgrade_premium',
  CHANGE_LANGUAGE = 'change_language',
}
