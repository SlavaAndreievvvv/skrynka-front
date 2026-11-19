import type { ImportPlan, Vault, VaultBackup } from '#core/vault/index.ts'

/** What the backup card needs from the vault — passed down as props. */
export type BackupSource = Pick<
  Vault,
  'exportBackup' | 'isBackupPasswordNeeded' | 'prepareImport' | 'importBackup'
>

/**
 * Where the import is. A checked backup holds ciphertext only; the backup
 * password is never kept here (it lives in the check call).
 */
export type ImportStep =
  | { kind: 'idle' }
  | { kind: 'checking'; backup: VaultBackup | null }
  | { kind: 'needs-password'; backup: VaultBackup }
  | { kind: 'ready'; plan: ImportPlan }
  | { kind: 'importing'; plan: ImportPlan; importedCount: number }
  | { kind: 'done'; importedCount: number }
