import type { CustomField, CustomFieldProblem, EntryTemplate, TemplateFieldKey } from '#core/vault/index.ts'
import type { CustomFieldRow } from '../entities/vaultTypes.ts'

/** Row ids only key React elements; a counter owned by the form hands them out. */
export type RowIdFactory = () => number

export type CustomFieldPatch = Partial<CustomField>

export function toCustomFieldRows(fields: readonly CustomField[], createRowId: RowIdFactory): CustomFieldRow[] {
  return fields.map((field) => ({ ...field, rowId: createRowId() }))
}

/** Back to fields: the row id goes, a newer version's `extra` stays. */
export function toCustomFields(rows: readonly CustomFieldRow[]): CustomField[] {
  return rows.map((row) => {
    const field: CustomField = { name: row.name, value: row.value, isSecret: row.isSecret }
    if (row.extra) field.extra = row.extra
    return field
  })
}

/** A new row starts secret: hiding is the safe default, one click on the lock opens it. */
export function addEmptyRow(rows: readonly CustomFieldRow[], rowId: number): CustomFieldRow[] {
  return [...rows, { rowId, name: '', value: '', isSecret: true }]
}

export function updateRow(rows: readonly CustomFieldRow[], rowId: number, patch: CustomFieldPatch): CustomFieldRow[] {
  return rows.map((row) => (row.rowId === rowId ? { ...row, ...patch } : row))
}

export function removeRow(rows: readonly CustomFieldRow[], rowId: number): CustomFieldRow[] {
  return rows.filter((row) => row.rowId !== rowId)
}

/** The empty slots a template offers (card: holder, expiry, CVV, PIN), named in the current language. */
export function buildTemplateRows(
  template: EntryTemplate,
  fieldNames: Readonly<Record<TemplateFieldKey, string>>,
  createRowId: RowIdFactory,
): CustomFieldRow[] {
  return template.fields.map((field) => ({
    rowId: createRowId(),
    name: fieldNames[field.key],
    value: '',
    isSecret: field.isSecret,
  }))
}

export interface TemplateSwitch {
  rows: readonly CustomFieldRow[]
  previousTemplate: EntryTemplate
  nextTemplate: EntryTemplate
  fieldNames: Readonly<Record<TemplateFieldKey, string>>
}

/**
 * Swap template rows on a type change only when the template really changes and the rows are still
 * exactly the previous template's empty slots — a row the user added, named or filled is never lost.
 */
export function canSwitchTemplateRows({ rows, previousTemplate, nextTemplate, fieldNames }: TemplateSwitch): boolean {
  if (previousTemplate === nextTemplate) return false
  const slotNames = previousTemplate.fields.map((field) => fieldNames[field.key])
  return rows.length === slotNames.length && rows.every((row, index) => row.value === '' && row.name === slotNames[index])
}

/** Pasted `.env` variables: a row with the same name gets the new value, the rest are appended. */
export function mergeEnvRows(
  rows: readonly CustomFieldRow[],
  envFields: readonly CustomField[],
  createRowId: RowIdFactory,
): CustomFieldRow[] {
  const envValues = new Map(envFields.map((field) => [field.name, field.value]))
  const merged = rows.map((row) => {
    const envValue = envValues.get(row.name.trim())
    return envValue === undefined ? row : { ...row, value: envValue, isSecret: true }
  })
  const existingNames = new Set(rows.map((row) => row.name.trim()))
  const added = envFields.filter((field) => !existingNames.has(field.name))
  return [...merged, ...toCustomFieldRows(added, createRowId)]
}

export interface CustomFieldRowFeedback {
  nameProblem?: CustomFieldProblem['problem']
  valueProblem?: CustomFieldProblem['problem']
}

/** Problems by row id, only for rows the user has left (like text fields: silent until blur). */
export function getCustomFieldRowFeedback(
  rows: readonly CustomFieldRow[],
  problems: readonly CustomFieldProblem[],
  touchedRowIds: ReadonlySet<number>,
): Map<number, CustomFieldRowFeedback> {
  const feedback = new Map<number, CustomFieldRowFeedback>()
  for (const { index, part, problem } of problems) {
    const row = rows[index]
    if (!row || !touchedRowIds.has(row.rowId)) continue
    const rowFeedback = feedback.get(row.rowId) ?? {}
    feedback.set(row.rowId, part === 'name' ? { ...rowFeedback, nameProblem: problem } : { ...rowFeedback, valueProblem: problem })
  }
  return feedback
}
