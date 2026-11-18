import type { EntryRecord } from '../../api/index.ts'
import { CIPHER, KDF_ALGORITHM, type KdfParams } from '../../crypto/index.ts'

export const BACKUP_APP = 'skrynka'
export const BACKUP_VERSION = 1

/** Backup file format (CLAUDE.md → "Експорт бекапу"). Entries stay encrypted. */
export interface VaultBackup {
  app: typeof BACKUP_APP
  version: typeof BACKUP_VERSION
  exportedAt: string
  email: string
  kdf: { algorithm: string; salt: string; iterations: number }
  cipher: string
  entries: EntryRecord[]
}

export interface BackupSource {
  email: string
  kdf: KdfParams
  /** Encrypted records exactly as the server stores them. */
  entryRecords: readonly EntryRecord[]
  exportedAt: Date
}

export function buildBackup({ email, kdf, entryRecords, exportedAt }: BackupSource): VaultBackup {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: exportedAt.toISOString(),
    email,
    kdf: { algorithm: KDF_ALGORITHM, salt: kdf.kdfSalt, iterations: kdf.kdfIterations },
    cipher: CIPHER,
    entries: entryRecords.map(({ id, iv, ciphertext, createdAt, updatedAt }) => ({
      id,
      iv,
      ciphertext,
      createdAt,
      updatedAt,
    })),
  }
}

export function serializeBackup(backup: VaultBackup): string {
  return JSON.stringify(backup, null, 2)
}

/** e.g. `skrynka-backup-2026-11-18.json` (UTC date). */
export function buildBackupFileName(exportedAt: Date): string {
  return `${BACKUP_APP}-backup-${exportedAt.toISOString().slice(0, 10)}.json`
}
