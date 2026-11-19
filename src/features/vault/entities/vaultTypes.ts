import type { SecretClipboard } from '#core/clipboard/index.ts'
import type {
  EntryField,
  EntryFilter,
  Vault,
  VaultEntry,
  VaultEntryData,
  VaultLoadResult,
} from '#core/vault/index.ts'

/** What the vault screen needs from core — passed down as props. */
export type VaultStore = Pick<Vault, 'load' | 'create' | 'update' | 'remove' | 'exportBackup'>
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

export interface ClipboardCountdown {
  entryId: string
  secondsLeft: number
}

/** What the vault components get from VaultProvider. */
export interface VaultContextValue {
  state: VaultState
  /** Filtered by the current search/label and sorted by name. */
  visibleEntries: VaultEntry[]
  usedLabels: string[]
  reload(): Promise<void>
  changeFilter(filter: EntryFilter): void
  /** Encrypts and stores a new entry. Throws InvalidEntryError, EntryTooLargeError, … */
  createEntry(draft: VaultEntryData): Promise<void>
  /** Throws like createEntry; an entry deleted elsewhere also leaves the list. */
  updateEntry(id: string, draft: VaultEntryData): Promise<void>
  /** An entry that is already gone counts as removed. */
  removeEntry(id: string): Promise<void>
  /** Rejects when the browser refuses to copy. */
  copySecret(entryId: string, secret: string): Promise<void>
  /** The entry whose value is in the clipboard right now, until it is wiped. */
  clipboardCountdown: ClipboardCountdown | null
  /** Downloads the encrypted backup file. */
  exportBackup(): Promise<void>
}

export type VaultAction =
  | { type: 'loadStarted' }
  | { type: 'loadSucceeded'; result: VaultLoadResult }
  | { type: 'loadFailed'; error: unknown }
  | { type: 'filterChanged'; filter: EntryFilter }
  | { type: 'entryCreated'; entry: VaultEntry }
  | { type: 'entryUpdated'; entry: VaultEntry }
  | { type: 'entryRemoved'; id: string }

/** The entry form keeps the note as a string; an empty note is dropped on save. */
export type EntryDraft = Required<VaultEntryData>

/** Errors of one save attempt: next to a field, or above the form. */
export interface EntryFormErrors {
  fieldErrors: Partial<Record<EntryField, string>>
  formError?: string
}
