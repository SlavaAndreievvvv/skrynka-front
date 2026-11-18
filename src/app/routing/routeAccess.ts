import { ROUTE_PATHS } from '../../config/routePaths.ts'
import type { SessionSnapshot } from '../../core/session/index.ts'

/** Who may open a route: only a locked visitor, or only an unlocked user. */
export type RouteAccess = 'locked' | 'unlocked'

/**
 * Where to send the user instead of rendering the route; `null` = render it.
 * Locking (manual, idle or a page reload) therefore always lands on /login.
 */
export function getRedirectPath(
  access: RouteAccess,
  sessionStatus: SessionSnapshot['status'],
): string | null {
  if (access === 'unlocked' && sessionStatus === 'locked') return ROUTE_PATHS.login
  if (access === 'locked' && sessionStatus === 'unlocked') return ROUTE_PATHS.vault
  return null
}
