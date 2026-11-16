import type { ApiClient } from '../../api/index.ts'
import {
  DEFAULT_KDF_ITERATIONS,
  decryptJson,
  deriveKeys,
  encryptJson,
  randomSalt,
  type EncryptedPayload,
  type KdfParams,
} from '../../crypto/index.ts'
import { isMasterPasswordLongEnough, normalizeEmail } from '../entities/credentials.ts'
import { LOCKED_SNAPSHOT, type SessionSnapshot } from '../entities/session-snapshot.ts'
import { mapAuthError } from '../errors/map-auth-error.ts'
import { SessionLockedError } from '../errors/session-locked-error.ts'
import { WeakMasterPasswordError } from '../errors/weak-master-password-error.ts'

/** The slice of the API client a session needs (easy to fake in tests). */
export type SessionApi = Pick<ApiClient, 'auth' | 'onSessionExpired'>

export interface Session {
  /** Stable object until the session changes (for useSyncExternalStore). */
  getSnapshot(): SessionSnapshot
  subscribe(listener: () => void): () => void
  /** Creates an account and unlocks it. Throws WeakMasterPasswordError, AccountExistsError, … */
  register(email: string, password: string): Promise<void>
  /** prelogin → derive keys → login. Throws InvalidCredentialsError, …; stays locked on failure. */
  unlock(email: string, password: string): Promise<void>
  /** Forgets the key and revokes the server session. Never fails; safe when already locked. */
  lock(): Promise<void>
  /** Throw SessionLockedError while locked. */
  encrypt(data: unknown): Promise<EncryptedPayload>
  decrypt<T>(payload: EncryptedPayload): Promise<T>
}

/**
 * The encryption key lives only in this closure and is never returned:
 * callers get encrypt/decrypt instead.
 */
export function createSession(api: SessionApi): Session {
  let encKey: CryptoKey | undefined
  let snapshot: SessionSnapshot = LOCKED_SNAPSHOT
  // Bumped on every lock, so an unlock that was in flight cannot reopen it.
  let generation = 0
  const listeners = new Set<() => void>()

  api.onSessionExpired(() => closeSession())

  function publish(next: SessionSnapshot) {
    snapshot = next
    listeners.forEach((listener) => listener())
  }

  function closeSession() {
    generation++
    encKey = undefined
    if (snapshot.status === 'locked') return
    publish(LOCKED_SNAPSHOT)
  }

  /** Opens the session unless it was locked while we were signing in. */
  async function openSession(startedIn: number, email: string, kdf: KdfParams, key: CryptoKey) {
    if (startedIn !== generation) {
      await api.auth.logout()
      throw new SessionLockedError()
    }
    encKey = key
    publish({ status: 'unlocked', email, kdf })
  }

  async function signUp(email: string, password: string) {
    const startedIn = generation
    const kdf: KdfParams = { kdfSalt: randomSalt(), kdfIterations: DEFAULT_KDF_ITERATIONS }
    const keys = await deriveKeys(password, kdf)
    await api.auth.register({ email, authKey: keys.authKey, ...kdf })
    await openSession(startedIn, email, kdf, keys.encKey)
  }

  async function signIn(email: string, password: string) {
    const startedIn = generation
    const kdf = await api.auth.prelogin(email)
    const keys = await deriveKeys(password, kdf)
    await api.auth.login({ email, authKey: keys.authKey })
    await openSession(startedIn, email, kdf, keys.encKey)
  }

  function getEncKey(): CryptoKey {
    if (!encKey) throw new SessionLockedError()
    return encKey
  }

  return {
    getSnapshot: () => snapshot,

    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    async register(email, password) {
      if (!isMasterPasswordLongEnough(password)) throw new WeakMasterPasswordError()
      try {
        await signUp(normalizeEmail(email), password)
      } catch (error) {
        throw mapAuthError(error)
      }
    },

    async unlock(email, password) {
      try {
        await signIn(normalizeEmail(email), password)
      } catch (error) {
        throw mapAuthError(error)
      }
    },

    async lock() {
      closeSession()
      await api.auth.logout()
    },

    async encrypt(data) {
      return encryptJson(getEncKey(), data)
    },

    async decrypt<T>(payload: EncryptedPayload) {
      return decryptJson<T>(getEncKey(), payload)
    },
  }
}
