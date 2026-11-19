/** URLs never carry secrets, emails or search queries: they end up in history and server logs. */
export const ROUTE_PATHS = {
  login: '/login',
  register: '/register',
  vault: '/vault',
  profile: '/profile',
} as const
