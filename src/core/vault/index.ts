/** Public API of core/vault. */
export {
  EMPTY_FILTER,
  filterEntries,
  getUsedLabels,
  sortEntriesByName,
  type EntryFilter,
} from './entities/entry-filters.ts'
export { SUGGESTED_LABELS } from './entities/entry-labels.ts'
export {
  buildBackupFileName,
  serializeBackup,
  type VaultBackup,
} from './entities/vault-backup.ts'
export {
  ENTRY_FIELD_LIMITS,
  validateEntryData,
  type EntryField,
  type VaultEntry,
  type VaultEntryData,
} from './entities/vault-entry.ts'
export { InvalidEntryError } from './errors/invalid-entry-error.ts'
export { EntryNotFoundError, EntryTooLargeError, TooManyRequestsError } from './errors/vault-errors.ts'
export {
  createVault,
  type Vault,
  type VaultApi,
  type VaultDeps,
  type VaultLoadResult,
  type VaultSession,
} from './services/vault.ts'
