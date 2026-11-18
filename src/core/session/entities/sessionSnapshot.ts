import type { KdfParams } from '#core/crypto/index.ts'

/** What the UI may know about the session. Holds no secrets. */
export type SessionSnapshot =
  | { status: 'locked' }
  | { status: 'unlocked'; email: string; kdf: KdfParams }

export const LOCKED_SNAPSHOT: SessionSnapshot = Object.freeze({ status: 'locked' })
