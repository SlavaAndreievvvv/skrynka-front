import type { Session } from '#core/session/index.ts'

export type AccountSession = Pick<Session, 'subscribe' | 'getSnapshot'>

/** Logging out = locking: the key is forgotten and the refresh token revoked. */
export type LogoutSession = Pick<Session, 'lock'>
