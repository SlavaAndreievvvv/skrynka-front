import {
  InvalidEntryError,
  SUGGESTED_LABELS,
  type EntryField,
  type EntryProblems,
  type InvalidEntryProblem,
  type VaultEntry,
  type VaultEntryData,
} from '#core/vault/index.ts'
import { getErrorMessage } from '#i18n/index.ts'
import type { EntryDraft, EntryFormErrors } from '../entities/vaultTypes.ts'
import { toCustomFieldRows, toCustomFields, type RowIdFactory } from './customFieldRows.ts'

export const EMPTY_ENTRY_DRAFT: EntryDraft = Object.freeze({
  name: '',
  label: '',
  username: '',
  url: '',
  value: '',
  note: '',
  fields: [],
})

export function buildEntryDraft(entry: VaultEntry | null, createRowId: RowIdFactory): EntryDraft {
  if (!entry) return EMPTY_ENTRY_DRAFT
  return {
    name: entry.name,
    label: entry.label,
    username: entry.username ?? '',
    url: entry.url ?? '',
    value: entry.value,
    note: entry.note ?? '',
    fields: toCustomFieldRows(entry.fields ?? [], createRowId),
  }
}

/** Suggested labels first (in their order), then the user's own ones. */
export function buildLabelSuggestions(usedLabels: readonly string[]): string[] {
  return [...new Set([...SUGGESTED_LABELS, ...usedLabels])]
}

export interface EntryFieldFeedback {
  problem: InvalidEntryProblem | undefined
  /** Green frame: the field was checked, is fine and is filled in (an empty optional field stays neutral). */
  isValid: boolean
}

const NEUTRAL: EntryFieldFeedback = Object.freeze({ problem: undefined, isValid: false })

export interface EntryFieldCheck {
  field: EntryField
  draft: EntryDraft
  problems: EntryProblems
  touchedFields: ReadonlySet<EntryField | 'fields'>
}

export function getEntryFieldFeedback({ field, draft, problems, touchedFields }: EntryFieldCheck): EntryFieldFeedback {
  if (!touchedFields.has(field)) return NEUTRAL
  const problem = problems[field]
  return { problem, isValid: problem === undefined && draft[field] !== '' }
}

/** What the vault stores: row ids are a form detail. */
export function toEntryData(draft: EntryDraft): VaultEntryData {
  return { ...draft, fields: toCustomFields(draft.fields) }
}

/** A text field problem goes next to that field; anything else (incl. custom fields) above the form. */
export function mapEntryFormError(error: unknown): EntryFormErrors {
  const message = getErrorMessage(error)
  const isTextFieldError = error instanceof InvalidEntryError && error.field !== 'fields'
  if (isTextFieldError) return { fieldErrors: { [error.field]: message } }
  return { fieldErrors: {}, formError: message }
}
