import type { ApiClient, EntryPayload, EntryRecord } from '#core/api/index.ts'
import { DecryptionError } from '#core/crypto/index.ts'
import { SessionLockedError, type Session } from '#core/session/index.ts'
import { findNewEntries, isSameKdf, splitIntoBatches } from '../entities/backupImport.ts'
import { buildBackup, type VaultBackup } from '../entities/vaultBackup.ts'
import type { TemplateFieldNames } from '../entities/entryTemplates.ts'
import {
  MAX_CIPHERTEXT_LENGTH,
  validateEntryData,
  type PreservedEntryFields,
  type VaultEntry,
  type VaultEntryData,
} from '../entities/vaultEntry.ts'
import { StaleImportError } from '../errors/backupErrors.ts'
import { mapVaultError } from '../errors/mapVaultError.ts'
import { EntryTooLargeError, UnreadableEntryError } from '../errors/vaultErrors.ts'
import {
  parseEntryData,
  readPreservedFields,
  toEntryPlaintext,
  toVaultEntry,
} from '../mappers/entryMapper.ts'
import { readBackupContents } from './backupReader.ts'

/** The slices of the api client and session the vault needs (easy to fake). */
export type VaultApi = Pick<ApiClient, 'entries'>
export type VaultSession = Pick<Session, 'encrypt' | 'decrypt' | 'getSnapshot'>

export interface VaultDeps {
  api: VaultApi
  session: VaultSession
  /** Template field names in the interface language: they name the fields of pre-fields entries on reading. */
  getTemplateFieldNames: () => TemplateFieldNames
  /** Injectable clock for the backup timestamp. */
  now?: () => Date
}

export interface VaultLoadResult {
  entries: VaultEntry[]
  /** Entries that could not be decrypted or parsed; the rest of the vault still opens. */
  unreadableCount: number
}

/** A checked backup, ready to import. Holds ciphertext only (already encrypted with the current key). */
export interface ImportPlan {
  exportedAt: string
  email: string
  totalCount: number
  duplicateCount: number
  unreadableCount: number
  /** The new entries, encrypted with the current key, in backup order. */
  payloads: readonly EntryPayload[]
  /** Salt of the key the payloads use: a password change before the import makes the plan stale. */
  kdfSalt: string
}

export interface Vault {
  load(): Promise<VaultLoadResult>
  /** Throws InvalidEntryError / EntryTooLargeError before anything is sent. */
  create(draft: VaultEntryData): Promise<VaultEntry>
  /** `preservedFields` of the edited entry are re-encrypted with it (see readPreservedFields). */
  update(id: string, draft: VaultEntryData, preservedFields?: PreservedEntryFields): Promise<VaultEntry>
  remove(id: string): Promise<void>
  /** Fresh ciphertext from the server + KDF metadata; nothing is decrypted. */
  exportBackup(): Promise<VaultBackup>
  /** False when the backup was made with the current key (no password to ask for). */
  isBackupPasswordNeeded(backup: VaultBackup): boolean
  /** Decrypts, skips duplicates and unreadable entries, re-encrypts with the current key. Sends nothing. */
  prepareImport(backup: VaultBackup, password: string | null): Promise<ImportPlan>
  /** Sends the plan in batches; `onProgress` gets the number imported so far. Throws StaleImportError. */
  importBackup(plan: ImportPlan, onProgress?: (importedCount: number) => void): Promise<number>
}

interface EncryptedDraft {
  entryData: VaultEntryData
  payload: EntryPayload
}

/** Stateless; plaintext reaches the API only as session.encrypt output. */
export function createVault({ api, session, getTemplateFieldNames, now = () => new Date() }: VaultDeps): Vault {
  async function requestApi<T>(request: () => Promise<T>): Promise<T> {
    try {
      return await request()
    } catch (error) {
      throw mapVaultError(error)
    }
  }

  async function encryptDraft(
    draft: VaultEntryData,
    preservedFields: PreservedEntryFields = {},
  ): Promise<EncryptedDraft> {
    const entryData = validateEntryData(draft)
    // Known fields win: a field the user cleared must not come back from the preserved ones.
    const payload = await session.encrypt(toEntryPlaintext(entryData, preservedFields))
    if (payload.ciphertext.length > MAX_CIPHERTEXT_LENGTH) throw new EntryTooLargeError()
    return { entryData, payload }
  }

  function getOpenSnapshot() {
    const snapshot = session.getSnapshot()
    if (snapshot.status !== 'unlocked') throw new SessionLockedError()
    return snapshot
  }

  /** `null` for an entry that cannot be read; a locked session still throws. */
  async function decryptRecord(record: EntryRecord): Promise<VaultEntry | null> {
    try {
      const decrypted = await session.decrypt(record)
      return toVaultEntry(record, parseEntryData(decrypted, getTemplateFieldNames()), readPreservedFields(decrypted))
    } catch (error) {
      const isUnreadable = error instanceof DecryptionError || error instanceof UnreadableEntryError
      if (!isUnreadable) throw error
      return null
    }
  }

  async function loadEntries(): Promise<VaultLoadResult> {
    const records = await requestApi(() => api.entries.list())
    const decrypted = await Promise.all(records.map(decryptRecord))
    const entries = decrypted.filter((entry): entry is VaultEntry => entry !== null)
    return { entries, unreadableCount: records.length - entries.length }
  }

  return {
    load: loadEntries,

    async create(draft) {
      const { entryData, payload } = await encryptDraft(draft)
      const record = await requestApi(() => api.entries.create(payload))
      return toVaultEntry(record, entryData)
    },

    async update(id, draft, preservedFields = {}) {
      const { entryData, payload } = await encryptDraft(draft, preservedFields)
      const record = await requestApi(() => api.entries.update(id, payload))
      return toVaultEntry(record, entryData, preservedFields)
    },

    async remove(id) {
      await requestApi(() => api.entries.remove(id))
    },

    async exportBackup() {
      const snapshot = getOpenSnapshot()
      const entryRecords = await requestApi(() => api.entries.list())
      return buildBackup({
        email: snapshot.email,
        kdf: snapshot.kdf,
        entryRecords,
        exportedAt: now(),
      })
    },

    isBackupPasswordNeeded(backup) {
      return !isSameKdf(backup, getOpenSnapshot().kdf)
    },

    async prepareImport(backup, password) {
      const { kdf } = getOpenSnapshot()
      const contents = await readBackupContents({ backup, session, password, fieldNames: getTemplateFieldNames() })
      const { entries: existingEntries } = await loadEntries()
      const { newEntries, duplicateCount } = findNewEntries(contents.entries, existingEntries)
      const payloads: EntryPayload[] = []
      for (const entry of newEntries) payloads.push((await encryptDraft(entry, entry.preservedFields)).payload)
      return {
        exportedAt: backup.exportedAt,
        email: backup.email,
        totalCount: backup.entries.length,
        duplicateCount,
        unreadableCount: contents.unreadableCount,
        payloads,
        kdfSalt: kdf.kdfSalt,
      }
    },

    async importBackup(plan, onProgress) {
      if (getOpenSnapshot().kdf.kdfSalt !== plan.kdfSalt) throw new StaleImportError()
      let importedCount = 0
      for (const batch of splitIntoBatches(plan.payloads)) {
        await requestApi(() => api.entries.importBatch(batch))
        importedCount += batch.length
        onProgress?.(importedCount)
      }
      return importedCount
    },
  }
}
