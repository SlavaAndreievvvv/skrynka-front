import { InvalidEntryError, type InvalidEntryProblem } from '../errors/invalidEntryError.ts'
import {
  countCodePoints,
  countFilledFields,
  CUSTOM_FIELD_LIMITS,
  findCustomFieldProblems,
  normalizeCustomFields,
  type CustomField,
} from './customFields.ts'

/** Plaintext of one entry — exists only in memory, encrypted before it leaves the browser. */
export interface VaultEntryData {
  name: string
  label: string
  /** Shown as a link only when it is http(s) (`buildEntryLink`); any text is allowed. */
  url?: string
  note?: string
  /** The secrets of the entry (login, password, CVV …); at least one is filled in. */
  fields: CustomField[]
}

/** Fields this app version does not know (saved by a newer one): carried through edits untouched. */
export type PreservedEntryFields = Readonly<Record<string, unknown>>

/** Plaintext as stored: the known fields plus the ones a newer version added. */
export interface StoredEntryData extends VaultEntryData {
  /** Absent when the entry has no unknown fields. Never rendered. */
  preservedFields?: PreservedEntryFields
}

export interface VaultEntry extends StoredEntryData {
  id: string
  createdAt: string
  updatedAt: string
}

/** Max length per text field, in Unicode code points. */
export const ENTRY_FIELD_LIMITS = {
  name: 200,
  label: 50,
  url: 2_048,
  note: 5_000,
} as const

export type EntryField = keyof typeof ENTRY_FIELD_LIMITS

/** At most one problem per field, so a form can show it next to that field; `fields` is the list as a whole. */
export type EntryProblems = Partial<Record<EntryField | 'fields', InvalidEntryProblem>>

/** Server limit for the ciphertext; JSON escapes can exceed it, so it is checked after encryption. */
export const MAX_CIPHERTEXT_LENGTH = 100_000

/** Text fields above the field list, in form order: the first problem in this order is the one thrown. */
const FIELDS_ABOVE_LIST: readonly EntryField[] = ['name', 'label', 'url']
const REQUIRED_FIELDS: ReadonlySet<EntryField> = new Set(['name', 'label'])

export type OptionalEntryField = 'url' | 'note'

/** Kept only when filled in: an empty one is not stored at all. */
export const OPTIONAL_ENTRY_FIELDS: readonly OptionalEntryField[] = ['url', 'note']

/**
 * Every top-level key this version understands; anything else is preserved as is.
 * `value` and `username` are the pre-fields format: read as fields (entryMapper); `value` is written as ''.
 */
export const KNOWN_ENTRY_FIELDS: ReadonlySet<string> = new Set<string>([
  'name',
  'label',
  'fields',
  ...OPTIONAL_ENTRY_FIELDS,
  'value',
  'username',
])

/** Trims every text field. */
function normalizeEntryTexts(draft: VaultEntryData): Record<EntryField, string> {
  return {
    name: draft.name.trim(),
    label: draft.label.trim(),
    url: (draft.url ?? '').trim(),
    note: (draft.note ?? '').trim(),
  }
}

function findTextFieldProblem(field: EntryField, fieldText: string): InvalidEntryProblem | undefined {
  if (fieldText === '' && REQUIRED_FIELDS.has(field)) return 'required'
  if (countCodePoints(fieldText) > ENTRY_FIELD_LIMITS[field]) return 'too-long'
  return undefined
}

/** The list as a whole: at least one field filled in, not too many. */
function findFieldListProblem(fields: readonly CustomField[]): InvalidEntryProblem | undefined {
  const filledCount = countFilledFields(fields)
  if (filledCount === 0) return 'required'
  if (filledCount > CUSTOM_FIELD_LIMITS.count) return 'too-many'
  return undefined
}

/** Every problem of a draft at once (for live form feedback); `{}` when it can be saved. Rows: findCustomFieldProblems. */
export function findEntryProblems(draft: VaultEntryData): EntryProblems {
  const texts = normalizeEntryTexts(draft)
  const problems: EntryProblems = {}
  for (const field of [...FIELDS_ABOVE_LIST, 'note'] as const) {
    const problem = findTextFieldProblem(field, texts[field])
    if (problem) problems[field] = problem
  }
  const listProblem = findFieldListProblem(draft.fields)
  if (listProblem) problems.fields = listProblem
  return problems
}

/** Throws InvalidEntryError for the first problem in form order. */
function assertEntryValid(draft: VaultEntryData): void {
  const problems = findEntryProblems(draft)
  for (const field of FIELDS_ABOVE_LIST) {
    const problem = problems[field]
    if (problem) throw new InvalidEntryError(field, problem)
  }
  if (problems.fields) throw new InvalidEntryError('fields', problems.fields)
  const [rowProblem] = findCustomFieldProblems(draft.fields)
  if (rowProblem) {
    throw new InvalidEntryError('fields', rowProblem.problem, { index: rowProblem.index, part: rowProblem.part })
  }
  if (problems.note) throw new InvalidEntryError('note', problems.note)
}

/** Normalizes, drops empty optional fields and empty rows; throws InvalidEntryError for the first problem. */
export function validateEntryData(draft: VaultEntryData): VaultEntryData {
  assertEntryValid(draft)
  const texts = normalizeEntryTexts(draft)
  const normalized: VaultEntryData = { name: texts.name, label: texts.label, fields: normalizeCustomFields(draft.fields) }
  for (const field of OPTIONAL_ENTRY_FIELDS) {
    if (texts[field] !== '') normalized[field] = texts[field]
  }
  return normalized
}
