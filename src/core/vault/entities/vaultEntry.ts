import { InvalidEntryError, type InvalidEntryProblem } from '../errors/invalidEntryError.ts'

/** Plaintext of one entry — exists only in memory, encrypted before it leaves the browser. */
export interface VaultEntryData {
  name: string
  label: string
  value: string
  note?: string
}

export interface VaultEntry extends VaultEntryData {
  id: string
  createdAt: string
  updatedAt: string
}

/** Max length per field, in Unicode code points. */
export const ENTRY_FIELD_LIMITS = {
  name: 200,
  label: 50,
  value: 10_000,
  note: 5_000,
} as const

export type EntryField = keyof typeof ENTRY_FIELD_LIMITS

/** At most one problem per field, so a form can show it next to that field. */
export type EntryProblems = Partial<Record<EntryField, InvalidEntryProblem>>

/**
 * Server limit for the base64 ciphertext. Field limits keep normal entries far
 * below it, but JSON escapes (e.g. "\u0001" = 6 bytes) can still exceed it,
 * so the encrypted size is checked once more after encryption.
 */
export const MAX_CIPHERTEXT_LENGTH = 100_000

/** Field order of the form: the first problem in this order is the one thrown. */
const ENTRY_FIELDS: readonly EntryField[] = ['name', 'label', 'value', 'note']
const REQUIRED_FIELDS: ReadonlySet<EntryField> = new Set(['name', 'label', 'value'])

function countCodePoints(text: string): number {
  return [...text].length
}

/**
 * Trims name, label and note. The value is kept byte-for-byte — secrets may
 * contain spaces. The note is always a string here; empty means "no note".
 */
function normalizeEntryFields(draft: VaultEntryData): Record<EntryField, string> {
  return {
    name: draft.name.trim(),
    label: draft.label.trim(),
    value: draft.value,
    note: (draft.note ?? '').trim(),
  }
}

function findFieldProblem(field: EntryField, fieldText: string): InvalidEntryProblem | undefined {
  if (fieldText === '' && REQUIRED_FIELDS.has(field)) return 'required'
  if (countCodePoints(fieldText) > ENTRY_FIELD_LIMITS[field]) return 'too-long'
  return undefined
}

/** Every problem of a draft at once (for live form feedback); `{}` when it can be saved. */
export function findEntryProblems(draft: VaultEntryData): EntryProblems {
  const fields = normalizeEntryFields(draft)
  const problems: EntryProblems = {}
  for (const field of ENTRY_FIELDS) {
    const problem = findFieldProblem(field, fields[field])
    if (problem) problems[field] = problem
  }
  return problems
}

/**
 * Normalizes a draft before encryption (see normalizeEntryFields) and drops an
 * empty note. Throws InvalidEntryError for the first problem in form order.
 */
export function validateEntryData(draft: VaultEntryData): VaultEntryData {
  const problems = findEntryProblems(draft)
  for (const field of ENTRY_FIELDS) {
    const problem = problems[field]
    if (problem) throw new InvalidEntryError(field, problem)
  }

  const { name, label, value, note } = normalizeEntryFields(draft)
  const normalized: VaultEntryData = { name, label, value }
  if (note === '') return normalized
  return { ...normalized, note }
}
