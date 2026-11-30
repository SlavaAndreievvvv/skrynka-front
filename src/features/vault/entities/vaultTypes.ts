import type { SecretClipboard } from '#core/clipboard/index.ts'
import type {
  CustomField,
  EntryField,
  EntryFilter,
  Vault,
  VaultEntry,
  VaultEntryData,
  VaultLoadResult,
} from '#core/vault/index.ts'

export type VaultStore = Pick<Vault, 'load' | 'create' | 'update' | 'remove'>
export type EntryClipboard = Pick<SecretClipboard, 'copy'>

export type VaultLoadStatus = 'loading' | 'ready' | 'failed'

/** Decrypted entries live here, in memory only. */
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
  startedAt: number
  secondsLeft: number
}

export interface VaultContextValue {
  state: VaultState
  visibleEntries: VaultEntry[]
  usedLabels: string[]
  reload(): Promise<void>
  changeFilter(filter: EntryFilter): void
  /** Encrypts and stores a new entry. Throws InvalidEntryError, EntryTooLargeError, … */
  createEntry(draft: VaultEntryData): Promise<void>
  /** Throws like createEntry; an entry deleted elsewhere also leaves the list. */
  updateEntry(entry: VaultEntry, draft: VaultEntryData): Promise<void>
  /** An entry that is already gone counts as removed. */
  removeEntry(id: string): Promise<void>
  /** Rejects when the browser refuses to copy. */
  copySecret(entryId: string, secret: string): Promise<void>
  clipboardCountdown: ClipboardCountdown | null
}

export type VaultAction =
  | { type: 'loadStarted' }
  | { type: 'loadSucceeded'; result: VaultLoadResult }
  | { type: 'loadFailed'; error: unknown }
  | { type: 'filterChanged'; filter: EntryFilter }
  | { type: 'entryCreated'; entry: VaultEntry }
  | { type: 'entryUpdated'; entry: VaultEntry }
  | { type: 'entryRemoved'; id: string }

/** A custom field while it is edited; `rowId` only keys the React element. */
export interface CustomFieldRow extends CustomField {
  rowId: number
}

export interface CustomFieldRowState {
  nameError?: string
  valueError?: string
}

/** What the custom fields editor gets from the entry form. */
export interface CustomFieldsEditor {
  rows: CustomFieldRow[]
  /** Live errors by row id, only for rows the user has left. */
  rowStates: ReadonlyMap<number, CustomFieldRowState>
  /** The list as a whole (none filled for `env`, too many). */
  listError?: string
  addRow(): void
  changeRow(rowId: number, patch: Partial<CustomField>): void
  blurRow(rowId: number): void
  removeRow(rowId: number): void
  /** Adds the variables of a pasted `.env`; false when it has no KEY=value line. */
  pasteEnv(envText: string): boolean
}

/** The entry form keeps optional fields as strings; empty ones are dropped on save. */
export interface EntryDraft extends Required<Omit<VaultEntryData, 'fields'>> {
  fields: CustomFieldRow[]
}

export interface EntryFormErrors {
  fieldErrors: Partial<Record<EntryField, string>>
  formError?: string
}
