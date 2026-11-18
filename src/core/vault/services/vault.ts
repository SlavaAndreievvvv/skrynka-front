import type { ApiClient, EntryPayload, EntryRecord } from '../../api/index.ts'
import { DecryptionError } from '../../crypto/index.ts'
import { SessionLockedError, type Session } from '../../session/index.ts'
import { buildBackup, type VaultBackup } from '../entities/vault-backup.ts'
import {
  MAX_CIPHERTEXT_LENGTH,
  validateEntryData,
  type VaultEntry,
  type VaultEntryData,
} from '../entities/vault-entry.ts'
import { mapVaultError } from '../errors/map-vault-error.ts'
import { EntryTooLargeError, UnreadableEntryError } from '../errors/vault-errors.ts'
import { parseEntryData, toVaultEntry } from '../mappers/entry-mapper.ts'

/** The slices of the api client and session the vault needs (easy to fake). */
export type VaultApi = Pick<ApiClient, 'entries'>
export type VaultSession = Pick<Session, 'encrypt' | 'decrypt' | 'getSnapshot'>

export interface VaultDeps {
  api: VaultApi
  session: VaultSession
  /** Injectable clock for the backup timestamp. */
  now?: () => Date
}

export interface VaultLoadResult {
  entries: VaultEntry[]
  /** Entries that could not be decrypted or parsed; the rest of the vault still opens. */
  unreadableCount: number
}

export interface Vault {
  load(): Promise<VaultLoadResult>
  /** Throws InvalidEntryError / EntryTooLargeError before anything is sent. */
  create(draft: VaultEntryData): Promise<VaultEntry>
  update(id: string, draft: VaultEntryData): Promise<VaultEntry>
  remove(id: string): Promise<void>
  /** Fresh ciphertext from the server + KDF metadata; nothing is decrypted. */
  exportBackup(): Promise<VaultBackup>
}

interface EncryptedDraft {
  entryData: VaultEntryData
  payload: EntryPayload
}

/**
 * Stateless: the decrypted entries for rendering live in the UI state.
 * Plaintext reaches the API only as `session.encrypt(...)` output.
 */
export function createVault({ api, session, now = () => new Date() }: VaultDeps): Vault {
  async function requestApi<T>(request: () => Promise<T>): Promise<T> {
    try {
      return await request()
    } catch (error) {
      throw mapVaultError(error)
    }
  }

  async function encryptDraft(draft: VaultEntryData): Promise<EncryptedDraft> {
    const entryData = validateEntryData(draft)
    const payload = await session.encrypt(entryData)
    if (payload.ciphertext.length > MAX_CIPHERTEXT_LENGTH) throw new EntryTooLargeError()
    return { entryData, payload }
  }

  /** `null` for an entry that cannot be read; a locked session still throws. */
  async function decryptRecord(record: EntryRecord): Promise<VaultEntry | null> {
    try {
      return toVaultEntry(record, parseEntryData(await session.decrypt(record)))
    } catch (error) {
      const isUnreadable = error instanceof DecryptionError || error instanceof UnreadableEntryError
      if (!isUnreadable) throw error
      return null
    }
  }

  return {
    async load() {
      const records = await requestApi(() => api.entries.list())
      const decrypted = await Promise.all(records.map(decryptRecord))
      const entries = decrypted.filter((entry): entry is VaultEntry => entry !== null)
      return { entries, unreadableCount: records.length - entries.length }
    },

    async create(draft) {
      const { entryData, payload } = await encryptDraft(draft)
      const record = await requestApi(() => api.entries.create(payload))
      return toVaultEntry(record, entryData)
    },

    async update(id, draft) {
      const { entryData, payload } = await encryptDraft(draft)
      const record = await requestApi(() => api.entries.update(id, payload))
      return toVaultEntry(record, entryData)
    },

    async remove(id) {
      await requestApi(() => api.entries.remove(id))
    },

    async exportBackup() {
      const snapshot = session.getSnapshot()
      if (snapshot.status !== 'unlocked') throw new SessionLockedError()
      const entryRecords = await requestApi(() => api.entries.list())
      return buildBackup({
        email: snapshot.email,
        kdf: snapshot.kdf,
        entryRecords,
        exportedAt: now(),
      })
    },
  }
}
