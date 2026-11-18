/** Public API of core/vault. */
export {
  EMPTY_FILTER,
  filterEntries,
  getUsedLabels,
  sortEntriesByName,
  type EntryFilter,
} from './entities/entryFilters.ts'
export { SUGGESTED_LABELS } from './entities/entryLabels.ts'
export {
  buildBackupFileName,
  serializeBackup,
  type VaultBackup,
} from './entities/vaultBackup.ts'
export {
  ENTRY_FIELD_LIMITS,
  validateEntryData,
  type EntryField,
  type VaultEntry,
  type VaultEntryData,
} from './entities/vaultEntry.ts'
export { InvalidEntryError } from './errors/invalidEntryError.ts'
export { EntryNotFoundError, EntryTooLargeError, TooManyRequestsError } from './errors/vaultErrors.ts'
export {
  createVault,
  type Vault,
  type VaultApi,
  type VaultDeps,
  type VaultLoadResult,
  type VaultSession,
} from './services/vault.ts'
