import { InvalidEntryError, type InvalidEntryProblem } from '../errors/invalidEntryError.ts'
import {
  countCodePoints,
  countFilledFields,
  CUSTOM_FIELD_LIMITS,
  findCustomFieldProblems,
  normalizeCustomFields,
  type CustomField,
} from './customFields.ts'
import { getEntryTemplate } from './entryTemplates.ts'

/** Plaintext of one entry — exists only in memory, encrypted before it leaves the browser. */
export interface VaultEntryData {
  name: string
  label: string
  /** The main secret; `''` for a type without one (`env`, see entryTemplates). */
  value: string
  note?: string
  /** Login on the site; not secret, so it is searchable and shown on the card. */
  username?: string
  /** Shown as a link only when it is http(s) (`buildEntryLink`); any text is allowed. */
  url?: string
  /** Extra fields (card CVV, env variables …); absent when there are none. */
  fields?: CustomField[]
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
  username: 200,
  url: 2_048,
  value: 10_000,
  note: 5_000,
} as const

export type EntryField = keyof typeof ENTRY_FIELD_LIMITS

/** At most one problem per field, so a form can show it next to that field; `fields` is the list as a whole. */
export type EntryProblems = Partial<Record<EntryField | 'fields', InvalidEntryProblem>>

/** Server limit for the ciphertext; JSON escapes can exceed it, so it is checked after encryption. */
export const MAX_CIPHERTEXT_LENGTH = 100_000

/** Text fields above the custom fields, in form order: the first problem in this order is the one thrown. */
const FIELDS_ABOVE_CUSTOM: readonly EntryField[] = ['name', 'label', 'username', 'url', 'value']

export type OptionalEntryField = 'username' | 'url' | 'note'

/** Kept only when filled in: an empty one is not stored at all. */
export const OPTIONAL_ENTRY_FIELDS: readonly OptionalEntryField[] = ['username', 'url', 'note']

/** Every field of the plaintext this version understands; anything else is preserved as is. */
export const KNOWN_ENTRY_FIELDS: ReadonlySet<string> = new Set<string>([
  'name',
  'label',
  'value',
  'fields',
  ...OPTIONAL_ENTRY_FIELDS,
])

/** Trims every field but the value, which stays byte-for-byte (secrets may contain spaces). */
function normalizeEntryFields(draft: VaultEntryData): Record<EntryField, string> {
  return {
    name: draft.name.trim(),
    label: draft.label.trim(),
    username: (draft.username ?? '').trim(),
    url: (draft.url ?? '').trim(),
    value: draft.value,
    note: (draft.note ?? '').trim(),
  }
}

function isFieldRequired(field: EntryField, label: string): boolean {
  if (field === 'value') return getEntryTemplate(label).valueKind !== null
  return field === 'name' || field === 'label'
}

function findTextFieldProblem(field: EntryField, texts: Record<EntryField, string>): InvalidEntryProblem | undefined {
  const fieldText = texts[field]
  if (fieldText === '' && isFieldRequired(field, texts.label)) return 'required'
  if (countCodePoints(fieldText) > ENTRY_FIELD_LIMITS[field]) return 'too-long'
  return undefined
}

/** The list as a whole: not too many rows; a type without a main value needs at least one field. */
function findFieldListProblem(draft: VaultEntryData): InvalidEntryProblem | undefined {
  const filledCount = countFilledFields(draft.fields ?? [])
  if (filledCount > CUSTOM_FIELD_LIMITS.count) return 'too-many'
  const needsField = getEntryTemplate(draft.label).valueKind === null && draft.value === ''
  if (needsField && filledCount === 0) return 'required'
  return undefined
}

/** Every problem of a draft at once (for live form feedback); `{}` when it can be saved. Rows: findCustomFieldProblems. */
export function findEntryProblems(draft: VaultEntryData): EntryProblems {
  const texts = normalizeEntryFields(draft)
  const problems: EntryProblems = {}
  for (const field of [...FIELDS_ABOVE_CUSTOM, 'note'] as const) {
    const problem = findTextFieldProblem(field, texts)
    if (problem) problems[field] = problem
  }
  const listProblem = findFieldListProblem(draft)
  if (listProblem) problems.fields = listProblem
  return problems
}

/** Throws InvalidEntryError for the first problem in form order. */
function assertEntryValid(draft: VaultEntryData): void {
  const problems = findEntryProblems(draft)
  for (const field of FIELDS_ABOVE_CUSTOM) {
    const problem = problems[field]
    if (problem) throw new InvalidEntryError(field, problem)
  }
  if (problems.fields) throw new InvalidEntryError('fields', problems.fields)
  const [rowProblem] = findCustomFieldProblems(draft.fields ?? [])
  if (rowProblem) {
    throw new InvalidEntryError('fields', rowProblem.problem, { index: rowProblem.index, part: rowProblem.part })
  }
  if (problems.note) throw new InvalidEntryError('note', problems.note)
}

/** Normalizes, drops empty optional fields and empty rows; throws InvalidEntryError for the first problem. */
export function validateEntryData(draft: VaultEntryData): VaultEntryData {
  assertEntryValid(draft)
  const texts = normalizeEntryFields(draft)
  const normalized: VaultEntryData = { name: texts.name, label: texts.label, value: texts.value }
  for (const field of OPTIONAL_ENTRY_FIELDS) {
    if (texts[field] !== '') normalized[field] = texts[field]
  }
  const fields = normalizeCustomFields(draft.fields ?? [])
  if (fields.length > 0) normalized.fields = fields
  return normalized
}
