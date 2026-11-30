import type { CustomFieldLocation, InvalidEntryProblem } from '../errors/invalidEntryError.ts'

/** An extra field of an entry (card CVV, an env variable …). Lives inside the encrypted entry. */
export interface CustomField {
  name: string
  value: string
  /** Hidden by default, not searchable, copied through the clearing clipboard. */
  isSecret: boolean
  /** Properties a newer app version added to this field: re-encrypted untouched, never shown. */
  extra?: Readonly<Record<string, unknown>>
}

/** Lengths in Unicode code points. */
export const CUSTOM_FIELD_LIMITS = { count: 50, name: 100, value: 10_000 } as const

export interface CustomFieldProblem extends CustomFieldLocation {
  problem: InvalidEntryProblem
}

export function countCodePoints(text: string): number {
  return [...text].length
}

/** A row without a value is dropped on save (an empty template slot or a half-typed name). */
function isFilledField(field: CustomField): boolean {
  return field.value !== ''
}

/** Trims names, keeps values byte-for-byte, drops rows without a value. */
export function normalizeCustomFields(fields: readonly CustomField[]): CustomField[] {
  return fields
    .filter(isFilledField)
    .map((field) => {
      const normalized: CustomField = { name: field.name.trim(), value: field.value, isSecret: field.isSecret }
      if (field.extra) normalized.extra = field.extra
      return normalized
    })
}

function findRowProblems(field: CustomField, index: number): CustomFieldProblem[] {
  if (!isFilledField(field)) return []
  const name = field.name.trim()
  const problems: CustomFieldProblem[] = []
  if (name === '') problems.push({ index, part: 'name', problem: 'required' })
  if (countCodePoints(name) > CUSTOM_FIELD_LIMITS.name) problems.push({ index, part: 'name', problem: 'too-long' })
  if (countCodePoints(field.value) > CUSTOM_FIELD_LIMITS.value) {
    problems.push({ index, part: 'value', problem: 'too-long' })
  }
  return problems
}

/** Problems of individual rows, indexed like the input (rows the user sees). */
export function findCustomFieldProblems(fields: readonly CustomField[]): CustomFieldProblem[] {
  return fields.flatMap(findRowProblems)
}

export function countFilledFields(fields: readonly CustomField[]): number {
  return fields.filter(isFilledField).length
}
