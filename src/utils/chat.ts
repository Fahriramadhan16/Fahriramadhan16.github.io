const reservedChatNames = new Set([
  'admin',
  'administrator',
  'fahri',
  'fahristudio',
  'owner',
  'system',
  'moderator',
  'support',
])

export function isChatGmailAddress(value: string): boolean {
  return /^[^@\s]+@gmail\.com$/i.test(value.trim())
}

export function isValidChatUsername(value: string): boolean {
  const username = value.trim().toLowerCase()
  return /^[a-z0-9_]{3,24}$/.test(username) && !reservedChatNames.has(username)
}
