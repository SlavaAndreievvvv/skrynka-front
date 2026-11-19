import {
  InvalidEntryError,
  SUGGESTED_LABELS,
  type EntryField,
  type EntryProblems,
  type InvalidEntryProblem,
  type VaultEntry,
} from '#core/vault/index.ts'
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

export interface EntryFieldFeedback {
  problem: InvalidEntryProblem | undefined
  /** Green frame: the field was checked, is fine and is filled in (an empty note stays neutral). */
  isValid: boolean
}

const NEUTRAL: EntryFieldFeedback = Object.freeze({ problem: undefined, isValid: false })

export interface EntryFieldCheck {
  field: EntryField
  draft: EntryDraft
  problems: EntryProblems
  touchedFields: ReadonlySet<EntryField>
}

/** Silent until the field was left (or the form submitted); then live on every keystroke. */
export function getEntryFieldFeedback({ field, draft, problems, touchedFields }: EntryFieldCheck): EntryFieldFeedback {
  if (!touchedFields.has(field)) return NEUTRAL
  const problem = problems[field]
  return { problem, isValid: problem === undefined && draft[field] !== '' }
}

/** A validation problem goes next to its field; anything else above the form. */
export function mapEntryFormError(error: unknown): EntryFormErrors {
  const message = getErrorMessage(error)
  if (error instanceof InvalidEntryError) return { fieldErrors: { [error.field]: message } }
  return { fieldErrors: {}, formError: message }
}
