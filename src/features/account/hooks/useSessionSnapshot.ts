import { useSyncExternalStore } from 'react'
import type { Session, SessionSnapshot } from '#core/session/index.ts'

export const useSessionSnapshot = (session: Pick<Session, 'subscribe' | 'getSnapshot'>): SessionSnapshot => {
  return useSyncExternalStore(session.subscribe, session.getSnapshot)
}
