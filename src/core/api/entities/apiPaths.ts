export const API_BASE_URL = '/api'

export const AUTH_PATH = {
  prelogin: '/auth/prelogin',
  register: '/auth/register',
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
} as const

export const ENTRIES_PATH = '/entries'

export function buildEntryPath(id: string): string {
  return `${ENTRIES_PATH}/${encodeURIComponent(id)}`
}
