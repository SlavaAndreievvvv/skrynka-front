import type { ApiClient, EntryRecord, ReencryptedEntry } from '#core/api/index.ts'
import {
  DecryptionError,
  DEFAULT_KDF_ITERATIONS,
  decryptJson,
  deriveKeys,
  encryptJson,
  generateSalt,
  type EncryptedPayload,
  type KdfParams,
} from '#core/crypto/index.ts'
import { isMasterPasswordLongEnough, normalizeEmail } from '../entities/credentials.ts'
import { LOCKED_SNAPSHOT, type SessionSnapshot } from '../entities/sessionSnapshot.ts'
import { mapAuthError } from '../errors/mapAuthError.ts'
import { mapPasswordChangeError } from '../errors/mapPasswordChangeError.ts'
import { SessionLockedError } from '../errors/sessionLockedError.ts'
import { WeakMasterPasswordError } from '../errors/weakMasterPasswordError.ts'

/** The slice of the API client a session needs (easy to fake in tests). */
export type SessionApi = Pick<ApiClient, 'auth' | 'account' | 'onSessionExpired'> & {
  entries: Pick<ApiClient['entries'], 'list'>
}

export interface Session {
  /** Stable object until the session changes (for useSyncExternalStore). */
  getSnapshot(): SessionSnapshot
  subscribe(listener: () => void): () => void
  /** Creates an account and unlocks it. Throws WeakMasterPasswordError, AccountExistsError, … */
  register(email: string, password: string): Promise<void>
  /** prelogin → derive keys → login. Throws InvalidCredentialsError, …; stays locked on failure. */
  unlock(email: string, password: string): Promise<void>
  /**
   * Re-encrypts every entry with a key from `newPassword` and swaps the
   * credentials on the server in one transaction; other sessions end.
   * Throws WeakMasterPasswordError, InvalidCurrentPasswordError,
   * VaultChangedError, SessionLockedError, …; on failure nothing changed.
   */
  changeMasterPassword(currentPassword: string, newPassword: string): Promise<void>
  /** Forgets the key and revokes the server session. Never fails; safe when already locked. */
  lock(): Promise<void>
  /** Throw SessionLockedError while locked. */
  encrypt(data: unknown): Promise<EncryptedPayload>
  decrypt<T>(payload: EncryptedPayload): Promise<T>
}

/** A successful sign-in/up, about to become the open session. */
interface SignedInSession {
  /** `generation` when the sign-in started (see createSession). */
  startedIn: number
  email: string
  kdf: KdfParams
  encKey: CryptoKey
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

  function publishSnapshot(next: SessionSnapshot) {
    snapshot = next
    listeners.forEach((listener) => listener())
  }

  function closeSession() {
    generation++
    encKey = undefined
    if (snapshot.status === 'locked') return
    publishSnapshot(LOCKED_SNAPSHOT)
  }

  /** Opens the session unless it was locked while we were signing in. */
  async function openSession(signedIn: SignedInSession) {
    if (signedIn.startedIn !== generation) {
      await api.auth.logout()
      throw new SessionLockedError()
    }
    encKey = signedIn.encKey
    publishSnapshot({ status: 'unlocked', email: signedIn.email, kdf: signedIn.kdf })
  }

  async function signUp(email: string, password: string) {
    const startedIn = generation
    const kdf: KdfParams = { kdfSalt: generateSalt(), kdfIterations: DEFAULT_KDF_ITERATIONS }
    const { encKey: derivedEncKey, authKey } = await deriveKeys(password, kdf)
    await api.auth.register({ email, authKey, ...kdf })
    await openSession({ startedIn, email, kdf, encKey: derivedEncKey })
  }

  async function signIn(email: string, password: string) {
    const startedIn = generation
    const kdf = await api.auth.prelogin(email)
    const { encKey: derivedEncKey, authKey } = await deriveKeys(password, kdf)
    await api.auth.login({ email, authKey })
    await openSession({ startedIn, email, kdf, encKey: derivedEncKey })
  }

  /** An entry the current key cannot read stays as it is: nothing is lost that was not lost already. */
  async function reencryptEntry(
    entryRecord: EntryRecord,
    keys: { currentKey: CryptoKey; newKey: CryptoKey },
  ): Promise<ReencryptedEntry> {
    const { id, iv, ciphertext } = entryRecord
    let entryData: unknown
    try {
      entryData = await decryptJson(keys.currentKey, entryRecord)
    } catch (error) {
      if (!(error instanceof DecryptionError)) throw error
      return { id, iv, ciphertext }
    }
    return { id, ...(await encryptJson(keys.newKey, entryData)) }
  }

  async function rotateMasterPassword(currentPassword: string, newPassword: string) {
    const startedIn = generation
    const currentKey = getEncKey()
    const openSnapshot = snapshot
    if (openSnapshot.status !== 'unlocked') throw new SessionLockedError()

    const { authKey: currentAuthKey } = await deriveKeys(currentPassword, openSnapshot.kdf)
    const newKdf: KdfParams = { kdfSalt: generateSalt(), kdfIterations: DEFAULT_KDF_ITERATIONS }
    const { encKey: newKey, authKey: newAuthKey } = await deriveKeys(newPassword, newKdf)
    const entryRecords = await api.entries.list()
    const entries = await Promise.all(
      entryRecords.map((entryRecord) => reencryptEntry(entryRecord, { currentKey, newKey })),
    )
    await api.account.changePassword({
      currentAuthKey,
      newAuthKey,
      newKdfSalt: newKdf.kdfSalt,
      newKdfIterations: newKdf.kdfIterations,
      entries,
    })

    // Locked meanwhile: the server already has the new password, but this
    // session must not reopen — drop the token the change just stored.
    if (startedIn !== generation) {
      await api.auth.logout()
      throw new SessionLockedError()
    }
    encKey = newKey
    publishSnapshot({ ...openSnapshot, kdf: newKdf })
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

    async changeMasterPassword(currentPassword, newPassword) {
      if (!isMasterPasswordLongEnough(newPassword)) throw new WeakMasterPasswordError()
      try {
        await rotateMasterPassword(currentPassword, newPassword)
      } catch (error) {
        throw mapPasswordChangeError(error)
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
