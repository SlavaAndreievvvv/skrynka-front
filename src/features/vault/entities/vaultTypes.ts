import type { SecretClipboard } from '#core/clipboard/index.ts'
import type { EntryFilter, Vault, VaultEntry, VaultLoadResult } from '#core/vault/index.ts'

/** What the vault screen needs from core — passed down as props. */
export type VaultStore = Pick<Vault, 'load' | 'exportBackup'>
export type EntryClipboard = Pick<SecretClipboard, 'copy'>

export type VaultLoadStatus = 'loading' | 'ready' | 'failed'

/** Decrypted entries for rendering live here, in memory only. */
export interface VaultState {
  loadStatus: VaultLoadStatus
  entries: VaultEntry[]
  unreadableCount: number
  /** Whatever `load()` threw; turned into text by `getErrorMessage`. */
  loadError: unknown
  filter: EntryFilter
}

/** What the vault components get from VaultProvider. */
export interface VaultContextValue {
  state: VaultState
  /** Filtered by the current search/label and sorted by name. */
  visibleEntries: VaultEntry[]
  usedLabels: string[]
  reload(): Promise<void>
  changeFilter(filter: EntryFilter): void
  /** Rejects when the browser refuses to copy. */
  copySecret(secret: string): Promise<void>
  /** Downloads the encrypted backup file. */
  exportBackup(): Promise<void>
}

export type VaultAction =
  | { type: 'loadStarted' }
  | { type: 'loadSucceeded'; result: VaultLoadResult }
  | { type: 'loadFailed'; error: unknown }
  | { type: 'filterChanged'; filter: EntryFilter }
