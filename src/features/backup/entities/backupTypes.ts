import type { ImportPlan, Vault, VaultBackup } from '#core/vault/index.ts'

export type BackupSource = Pick<
  Vault,
  'exportBackup' | 'isBackupPasswordNeeded' | 'prepareImport' | 'importBackup'
>

/** A checked backup holds ciphertext only; the backup password lives only in the check call. */
export type ImportStep =
  | { kind: 'idle' }
  | { kind: 'checking'; backup: VaultBackup | null }
  | { kind: 'needs-password'; backup: VaultBackup }
  | { kind: 'ready'; plan: ImportPlan }
  | { kind: 'importing'; plan: ImportPlan; importedCount: number }
  | { kind: 'done'; importedCount: number }
