import { InlineKeyboard } from 'grammy'

/**
 * Main Admin Panel Menu
 */
export const adminMainMenu = new InlineKeyboard()
  .text('👥 User Management', 'admin:users')
  .row()
  .text('🎭 Scenario Management', 'admin:scenarios')
  .row()
  .text('📊 Analytics', 'admin:analytics')
  .row()
  .text('⚙️ System', 'admin:system')
  .row()
  .text('🔙 Back to Main Menu', 'menu:main')

/**
 * User Management Menu
 */
export const userManagementMenu = new InlineKeyboard()
  .text('📋 All Users', 'admin:users:list:1')
  .text('🔍 Search User', 'admin:users:search')
  .row()
  .text('📊 User Stats', 'admin:users:stats')
  .text('🚫 Banned Users', 'admin:users:banned')
  .row()
  .text('📢 Broadcast Message', 'admin:users:broadcast')
  .row()
  .text('🔙 Back', 'admin:main')

/**
 * User Actions Menu (for specific user)
 */
export function userActionsMenu(userId: number, isBanned: boolean): InlineKeyboard {
  const keyboard = new InlineKeyboard()

  if (isBanned) {
    keyboard.text('✅ Unban User', `admin:users:unban:${userId}`)
  }
  else {
    keyboard.text('🚫 Ban User', `admin:users:ban:${userId}`)
  }

  keyboard.row()
  keyboard.text('📊 View Stats', `admin:users:view:${userId}`)
  keyboard.text('💬 View Chats', `admin:users:chats:${userId}`).row()
  keyboard.text('🔙 Back to List', 'admin:users:list:1')

  return keyboard
}

/**
 * Broadcast Confirmation Menu
 */
export function broadcastConfirmMenu(messageId: string): InlineKeyboard {
  return new InlineKeyboard()
    .text('✅ Send to All Users', `admin:broadcast:confirm:${messageId}`)
    .text('❌ Cancel', 'admin:users')
}

/**
 * Pagination keyboard for user lists
 */
export function userListPagination(currentPage: number, totalPages: number, prefix: string): InlineKeyboard {
  const keyboard = new InlineKeyboard()

  if (currentPage > 1) {
    keyboard.text('◀️ Previous', `${prefix}:${currentPage - 1}`)
  }

  keyboard.text(`${currentPage}/${totalPages}`, 'noop')

  if (currentPage < totalPages) {
    keyboard.text('Next ▶️', `${prefix}:${currentPage + 1}`)
  }

  keyboard.row()
  keyboard.text('🔙 Back', 'admin:users')

  return keyboard
}
