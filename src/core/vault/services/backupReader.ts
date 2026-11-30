import type { EntryRecord } from '#core/api/index.ts'
import { DecryptionError, decryptJson, deriveKeys } from '#core/crypto/index.ts'
import { SessionLockedError } from '#core/session/index.ts'
import { isSameKdf } from '../entities/backupImport.ts'
import type { TemplateFieldNames } from '../entities/entryTemplates.ts'
import type { VaultBackup } from '../entities/vaultBackup.ts'
import { validateEntryData, type StoredEntryData } from '../entities/vaultEntry.ts'
import { BackupPasswordError, InvalidBackupError } from '../errors/backupErrors.ts'
import { InvalidEntryError } from '../errors/invalidEntryError.ts'
import { UnreadableEntryError } from '../errors/vaultErrors.ts'
import {
  parseEntryData,
  readPreservedFields,
  toStoredEntryData,
} from '../mappers/entryMapper.ts'
import type { VaultSession } from './vault.ts'

export interface BackupReadOptions {
  backup: VaultBackup
  session: VaultSession
  /** The password the backup was made with; `null` when it uses the current key. */
  password: string | null
  /** A backup may predate fields: its `username` / `value` become fields named from these. */
  fieldNames: TemplateFieldNames
}

export interface BackupContents {
  /** Validated plaintext — in memory only, re-encrypted before anything is sent. Fields of a newer version are kept. */
  entries: StoredEntryData[]
  unreadableCount: number
}

interface BackupDecryptor {
  decrypt: (record: EntryRecord) => Promise<unknown>
  usesCurrentKey: boolean
}

/** A key derived from the backup's own (untrusted) KDF params; bad params mean a bad file. */
async function deriveBackupKey(backup: VaultBackup, password: string): Promise<CryptoKey> {
  try {
    const keys = await deriveKeys(password, {
      kdfSalt: backup.kdf.salt,
      kdfIterations: backup.kdf.iterations,
    })
    return keys.encKey
  } catch (error) {
    // deriveKeys rejects out-of-range iterations or a wrong-size salt with RangeError.
    if (error instanceof RangeError) throw new InvalidBackupError('malformed', { cause: error })
    throw error
  }
}

async function buildBackupDecryptor({ backup, session, password }: BackupReadOptions): Promise<BackupDecryptor> {
  const snapshot = session.getSnapshot()
  if (snapshot.status !== 'unlocked') throw new SessionLockedError()
  if (isSameKdf(backup, snapshot.kdf)) {
    return { decrypt: (record) => session.decrypt(record), usesCurrentKey: true }
  }
  if (password === null) throw new BackupPasswordError()
  const backupKey = await deriveBackupKey(backup, password)
  return { decrypt: (record) => decryptJson(backupKey, record), usesCurrentKey: false }
}

/** Unreadable entries are counted, not imported; a password that opens none is wrong. */
export async function readBackupContents(options: BackupReadOptions): Promise<BackupContents> {
  const { decrypt, usesCurrentKey } = await buildBackupDecryptor(options)
  const entries: StoredEntryData[] = []
  let undecryptableCount = 0
  let invalidCount = 0

  for (const record of options.backup.entries) {
    try {
      const decrypted = await decrypt(record)
      entries.push(toStoredEntryData(validateEntryData(parseEntryData(decrypted, options.fieldNames)), readPreservedFields(decrypted)))
    } catch (error) {
      if (error instanceof DecryptionError) undecryptableCount++
      else if (error instanceof UnreadableEntryError || error instanceof InvalidEntryError) invalidCount++
      else throw error
    }
  }

  const totalCount = options.backup.entries.length
  const isWrongPassword = !usesCurrentKey && totalCount > 0 && undecryptableCount === totalCount
  if (isWrongPassword) throw new BackupPasswordError()
  return { entries, unreadableCount: undecryptableCount + invalidCount }
}
