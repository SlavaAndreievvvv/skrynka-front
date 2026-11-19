import { InvalidEntryError, SUGGESTED_LABELS, type VaultEntry } from '#core/vault/index.ts'
import { getErrorMessage } from '#i18n/index.ts'
import type { EntryDraft, EntryFormErrors } from '../entities/vaultTypes.ts'

export const EMPTY_ENTRY_DRAFT: EntryDraft = Object.freeze({ name: '', label: '', value: '', note: '' })

/** Starting values of the form: empty for a new entry, a copy of the entry when editing. */
export function buildEntryDraft(entry: VaultEntry | null): EntryDraft {
  if (!entry) return EMPTY_ENTRY_DRAFT
  return { name: entry.name, label: entry.label, value: entry.value, note: entry.note ?? '' }
}

/** Suggested labels first (in their order), then the user's own ones. */
export function buildLabelSuggestions(usedLabels: readonly string[]): string[] {
  return [...new Set([...SUGGESTED_LABELS, ...usedLabels])]
}

/** A validation problem goes next to its field; anything else above the form. */
export function mapEntryFormError(error: unknown): EntryFormErrors {
  const message = getErrorMessage(error)
  if (error instanceof InvalidEntryError) return { fieldErrors: { [error.field]: message } }
  return { fieldErrors: {}, formError: message }
}
