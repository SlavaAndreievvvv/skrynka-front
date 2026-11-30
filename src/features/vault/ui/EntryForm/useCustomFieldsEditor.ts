import { useMemo, useState } from 'react'
import { findCustomFieldProblems, parseEnvFile, type CustomField } from '#core/vault/index.ts'
import { getCustomFieldProblemMessage } from '#i18n/index.ts'
import type { CustomFieldRow, CustomFieldRowState, CustomFieldsEditor } from '../../entities/vaultTypes.ts'
import {
  addEmptyRow,
  getCustomFieldRowFeedback,
  mergeEnvRows,
  removeRow,
  updateRow,
  type RowIdFactory,
} from '../../utils/customFieldRows.ts'

type RowsUpdate = (rows: CustomFieldRow[]) => CustomFieldRow[]

interface CustomFieldsEditorOptions {
  rows: CustomFieldRow[]
  updateRows: (update: RowsUpdate) => void
  createRowId: RowIdFactory
  listError?: string
}

const NO_TOUCHED_ROWS: ReadonlySet<number> = new Set()

/** The custom field rows of the entry form: edits, live row errors, a pasted `.env`. */
export const useCustomFieldsEditor = ({ rows, updateRows, createRowId, listError }: CustomFieldsEditorOptions) => {
  const [touchedRowIds, setTouchedRowIds] = useState(NO_TOUCHED_ROWS)
  const rowProblems = useMemo(() => findCustomFieldProblems(rows), [rows])
  const feedback = getCustomFieldRowFeedback(rows, rowProblems, touchedRowIds)
  const rowStates = new Map<number, CustomFieldRowState>()
  for (const [rowId, { nameProblem, valueProblem }] of feedback) {
    rowStates.set(rowId, {
      nameError: nameProblem && getCustomFieldProblemMessage('name', nameProblem),
      valueError: valueProblem && getCustomFieldProblemMessage('value', valueProblem),
    })
  }

  const touchAllRows = () => setTouchedRowIds(new Set(rows.map((row) => row.rowId)))

  const editor: CustomFieldsEditor = {
    rows,
    rowStates,
    listError,
    addRow: () => updateRows((previous) => addEmptyRow(previous, createRowId())),
    changeRow: (rowId: number, patch: Partial<CustomField>) => updateRows((previous) => updateRow(previous, rowId, patch)),
    blurRow: (rowId: number) =>
      setTouchedRowIds((previous) => (previous.has(rowId) ? previous : new Set([...previous, rowId]))),
    removeRow: (rowId: number) => updateRows((previous) => removeRow(previous, rowId)),
    pasteEnv: (envText: string) => {
      const envFields = parseEnvFile(envText)
      if (envFields.length === 0) return false
      updateRows((previous) => mergeEnvRows(previous, envFields, createRowId))
      return true
    },
  }

  return { editor, hasRowProblems: rowProblems.length > 0, touchAllRows }
}
