import { createCallbackData } from 'callback-data'

export const scenarioActions = createCallbackData('scenario', {
  action: String,
  id: Number,
})

export enum ScenarioAction {
  FREE_LIST = 'free_list',
  PREMIUM_LIST = 'premium_list',
  VIEW_DETAILS = 'view_details',
  START_CHAT = 'start_chat',
  CONTINUE_CHAT = 'continue_chat',
  START_NEW = 'start_new',
  BACK_LIST = 'back_list',
  BACK_DESCRIPTION = 'back_description',
}
