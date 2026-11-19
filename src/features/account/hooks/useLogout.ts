import { useCallback } from 'react'
import type { LogoutSession } from '../entities/accountTypes.ts'

/** Never rejects: a failed revoke is only logged, the local session is locked either way. */
export const useLogout = (session: LogoutSession): () => Promise<void> => {
  return useCallback(async () => {
    try {
      await session.lock()
    } catch (error) {
      console.error('Failed to log out', error)
    }
  }, [session])
}
