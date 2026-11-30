import { InvalidEntryError, type InvalidEntryProblem } from '../errors/invalidEntryError.ts'

/** Plaintext of one entry — exists only in memory, encrypted before it leaves the browser. */
export interface VaultEntryData {
  name: string
  label: string
  value: string
  note?: string
  /** Login on the site; not secret, so it is searchable and shown on the card. */
  username?: string
  /** Shown as a link only when it is http(s) (`buildEntryLink`); any text is allowed. */
  url?: string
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

/** Max length per field, in Unicode code points. */
export const ENTRY_FIELD_LIMITS = {
  name: 200,
  label: 50,
  username: 200,
  url: 2_048,
  value: 10_000,
  note: 5_000,
} as const

export type EntryField = keyof typeof ENTRY_FIELD_LIMITS

/** At most one problem per field, so a form can show it next to that field. */
export type EntryProblems = Partial<Record<EntryField, InvalidEntryProblem>>

/** Server limit for the ciphertext; JSON escapes can exceed it, so it is checked after encryption. */
export const MAX_CIPHERTEXT_LENGTH = 100_000

/** Field order of the form: the first problem in this order is the one thrown. */
const ENTRY_FIELDS: readonly EntryField[] = ['name', 'label', 'username', 'url', 'value', 'note']
const REQUIRED_FIELDS: ReadonlySet<EntryField> = new Set(['name', 'label', 'value'])

export type OptionalEntryField = 'username' | 'url' | 'note'

/** Kept only when filled in: an empty one is not stored at all. */
export const OPTIONAL_ENTRY_FIELDS: readonly OptionalEntryField[] = ['username', 'url', 'note']

/** Every field of the plaintext this version understands; anything else is preserved as is. */
export const KNOWN_ENTRY_FIELDS: ReadonlySet<string> = new Set<string>([
  'name',
  'label',
  'value',
  ...OPTIONAL_ENTRY_FIELDS,
])

function countCodePoints(text: string): number {
  return [...text].length
}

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

/** Normalizes, drops empty optional fields; throws InvalidEntryError for the first problem. */
export function validateEntryData(draft: VaultEntryData): VaultEntryData {
  const problems = findEntryProblems(draft)
  for (const field of ENTRY_FIELDS) {
    const problem = problems[field]
    if (problem) throw new InvalidEntryError(field, problem)
  }

  const fields = normalizeEntryFields(draft)
  const normalized: VaultEntryData = { name: fields.name, label: fields.label, value: fields.value }
  for (const field of OPTIONAL_ENTRY_FIELDS) {
    if (fields[field] !== '') normalized[field] = fields[field]
  }
  return normalized
}
