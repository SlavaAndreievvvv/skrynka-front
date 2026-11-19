import { useCallback } from 'react'
import type { LogoutSession } from '../entities/accountTypes.ts'

/**
 * Logs out: core forgets the key and revokes the refresh token; the route
 * guard then shows /login. Never rejects — a failed revoke is only logged,
 * the local session is locked either way.
 */
export function useLogout(session: LogoutSession): () => Promise<void> {
  return useCallback(async () => {
    try {
      await session.lock()
    } catch (error) {
      console.error('Failed to log out', error)
    }
  }, [session])
}
