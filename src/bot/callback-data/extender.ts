import { createCallbackData } from 'callback-data'

export const extenderActions = createCallbackData('extender', {
  action: String,
  id: Number,
})

export enum ExtenderAction {
  EXTEND = 'extend',
  CANCEL = 'cancel',
  DONT_SHOW_AGAIN = 'dont_show_again',
}
