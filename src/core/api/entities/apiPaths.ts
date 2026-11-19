export const API_BASE_URL = '/api'

export const AUTH_PATH = {
  prelogin: '/auth/prelogin',
  register: '/auth/register',
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
} as const

/** Authenticated (refreshable on 401) — deliberately not under /auth. */
export const ACCOUNT_PATH = {
  password: '/account/password',
} as const

export const ENTRIES_PATH = '/entries'

/** A batch of entries restored from a backup (1–500 per request, ≤ 4 MB). */
export const ENTRIES_IMPORT_PATH = '/entries/import'

export function buildEntryPath(id: string): string {
  return `${ENTRIES_PATH}/${encodeURIComponent(id)}`
}
