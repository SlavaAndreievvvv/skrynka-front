import type { Session } from '#core/session/index.ts'

/** What the account screens read: the snapshot only (status, email, KDF params) — no secrets. */
export type AccountSession = Pick<Session, 'subscribe' | 'getSnapshot'>

/** Logging out = locking: the key is forgotten and the refresh token revoked. */
export type LogoutSession = Pick<Session, 'lock'>
