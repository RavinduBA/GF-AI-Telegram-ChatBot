import { InlineKeyboard } from 'grammy'

/**
 * Main Admin Panel Menu
 */
export const adminMainMenu = new InlineKeyboard()
  .text('👥 Users', 'admin:users')
  .text('🎭 Scenarios', 'admin:scenarios')
  .row()
  .text('📊 Analytics', 'admin:analytics')
  .text('⚙️ System', 'admin:system')

/**
 * User Management Menu
 */
export const userManagementMenu = new InlineKeyboard()
  .text('📋 All Users', 'admin:users:list')
  .text('🔍 Search', 'admin:users:search')
  .row()
  .text('📊 Statistics', 'admin:users:stats')
  .text('� Active (10m)', 'admin:users:active')
  .row()
  .text('�🚫 Banned', 'admin:users:banned')
  .text('📢 Broadcast', 'admin:users:broadcast')
  .row()
  .text('🔙 Back', 'admin:main')

/**
 * Scenario Management Menu
 */
export const scenarioManagementMenu = new InlineKeyboard()
  .text('➕ Create', 'admin:scenarios:create')
  .text('📋 List All', 'admin:scenarios:list')
  .row()
  .text('✏️ Edit', 'admin:scenarios:edit')
  .text('🗑️ Delete', 'admin:scenarios:delete')
  .row()
  .text('🔙 Back', 'admin:main')

/**
 * Analytics Menu
 */
export const analyticsMenu = new InlineKeyboard()
  .text('👥 User Stats', 'admin:analytics:users')
  .text('💬 Chat Stats', 'admin:analytics:chats')
  .row()
  .text('🎭 Scenario Stats', 'admin:analytics:scenarios')
  .text('🔄 Refresh', 'admin:analytics:refresh')
  .row()
  .text('🔙 Back', 'admin:main')

/**
 * System Management Menu
 */
export const systemMenu = new InlineKeyboard()
  .text('🔍 Logs', 'admin:system:logs')
  .text('💳 API Usage', 'admin:system:api')
  .row()
  .text('❤️ Health', 'admin:system:health')
  .text('🔙 Back', 'admin:main')

/**
 * User Action Buttons (for individual user details)
 */
export function getUserActionButtons(telegramId: string, isBanned: boolean): InlineKeyboard {
  const keyboard = new InlineKeyboard()

  if (isBanned) {
    keyboard.text('✅ Unban', `admin:users:unban:${telegramId}`)
  }
  else {
    keyboard.text('🚫 Ban', `admin:users:ban:${telegramId}`)
  }

  keyboard.text('💬 Message', `admin:users:message:${telegramId}`).row()
  keyboard.text('🔙 Back to Users', 'admin:users:list')

  return keyboard
}

/**
 * Confirmation Dialog Buttons
 */
export function getConfirmationButtons(action: string, id: string): InlineKeyboard {
  return new InlineKeyboard()
    .text('✅ Confirm', `admin:confirm:${action}:${id}`)
    .text('❌ Cancel', `admin:cancel:${action}`)
}

/**
 * Pagination Buttons
 */
export function getPaginationButtons(
  currentPage: number,
  totalPages: number,
  baseCallback: string,
): InlineKeyboard {
  const keyboard = new InlineKeyboard()

  if (currentPage > 1) {
    keyboard.text('◀️ Previous', `${baseCallback}:${currentPage - 1}`)
  }

  if (currentPage < totalPages) {
    keyboard.text('Next ▶️', `${baseCallback}:${currentPage + 1}`)
  }

  return keyboard
}
