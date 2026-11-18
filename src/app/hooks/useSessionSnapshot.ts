import { useSyncExternalStore } from 'react'
import type { Session, SessionSnapshot } from '../../core/session/index.ts'

/** Re-renders on lock/unlock. The snapshot holds no secrets (status, email, KDF params). */
export function useSessionSnapshot(session: Pick<Session, 'subscribe' | 'getSnapshot'>): SessionSnapshot {
  return useSyncExternalStore(session.subscribe, session.getSnapshot)
}
