import { createCallbackData } from 'callback-data'

export const onboardingActions = createCallbackData('onboarding', {
  action: String,
  value: String,
})

export enum OnboardingAction {
  SELECT_GENDER = 'select_gender',
  SKIP_GENDER = 'skip_gender',
  SUBMIT_NICKNAME = 'submit_nickname',
  SKIP_NICKNAME = 'skip_nickname',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
  PREFER_NOT_TO_SAY = 'prefer_not_to_say',
}
