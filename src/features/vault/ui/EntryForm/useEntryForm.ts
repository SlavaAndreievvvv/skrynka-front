import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { findEntryProblems, getEntryTemplate, type EntryField, type VaultEntry } from '#core/vault/index.ts'
import { getEntryProblemMessage, getMessages } from '#i18n/index.ts'
import type { EntryDraft, EntryFormErrors } from '../../entities/vaultTypes.ts'
import { useVault } from '../../hooks/useVault.ts'
import { buildTemplateRows, canSwitchTemplateRows } from '../../utils/customFieldRows.ts'
import {
  buildEntryDraft,
  buildLabelSuggestions,
  getEntryFieldFeedback,
  mapEntryFormError,
  toEntryData,
} from '../../utils/entryForm.ts'
import { useCustomFieldsEditor } from './useCustomFieldsEditor.ts'

type TouchableField = EntryField | 'fields'

const NO_ERRORS: EntryFormErrors = { fieldErrors: {} }
const NO_TOUCHED_FIELDS: ReadonlySet<TouchableField> = new Set()
const ALL_FIELDS: ReadonlySet<TouchableField> = new Set(['name', 'label', 'url', 'fields', 'note'])

type FieldChangeEvent = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>

interface EntryFormOptions {
  /** `null` creates a new entry. */
  entry: VaultEntry | null
  onDone: () => void
}

/** Row ids only key React elements: unique within the page is enough, so a plain counter. */
let lastRowId = 0
const createRowId = () => ++lastRowId

/** Name, type, website and note; the secrets are the field rows (useCustomFieldsEditor). */
export const useEntryForm = ({ entry, onDone }: EntryFormOptions) => {
  const { usedLabels, createEntry, updateEntry } = useVault()
  const text = getMessages().vault
  const [draft, setDraft] = useState<EntryDraft>(() =>
    buildEntryDraft(entry, { createRowId, templateFieldNames: text.templateFieldNames }),
  )
  const [touchedFields, setTouchedFields] = useState(NO_TOUCHED_FIELDS)
  const [isSaving, setIsSaving] = useState(false)
  const [submitErrors, setSubmitErrors] = useState<EntryFormErrors>(NO_ERRORS)
  const labelSuggestions = useMemo(() => buildLabelSuggestions(usedLabels), [usedLabels])
  const problems = useMemo(() => findEntryProblems(draft), [draft])
  const listError = touchedFields.has('fields') && problems.fields ? getEntryProblemMessage('fields', problems.fields) : undefined
  const fields = useCustomFieldsEditor({
    rows: draft.fields,
    updateRows: (update) => setDraft((previous) => ({ ...previous, fields: update(previous.fields) })),
    createRowId,
    listError,
  })
  const hasProblems = Object.keys(problems).length > 0 || fields.hasRowProblems

  const getFieldState = (field: EntryField) => {
    const feedback = getEntryFieldFeedback({ field, draft, problems, touchedFields })
    const liveError = feedback.problem && getEntryProblemMessage(field, feedback.problem)
    return { error: submitErrors.fieldErrors[field] ?? liveError, isValid: feedback.isValid }
  }

  const touchField = (field: TouchableField) => {
    setTouchedFields((previous) => (previous.has(field) ? previous : new Set([...previous, field])))
  }

  const updateDraftField = (field: EntryField, fieldText: string) => {
    setDraft((previous) => {
      const updated = { ...previous, [field]: fieldText }
      // Templates fill only a new entry: an existing one keeps its fields whatever its type becomes.
      if (field !== 'label' || entry !== null) return updated
      const nextTemplate = getEntryTemplate(fieldText)
      const templateSwitch = {
        rows: previous.fields,
        previousTemplate: getEntryTemplate(previous.label),
        nextTemplate,
        fieldNames: text.templateFieldNames,
      }
      if (!canSwitchTemplateRows(templateSwitch)) return updated
      return { ...updated, fields: buildTemplateRows(nextTemplate, text.templateFieldNames, createRowId) }
    })
    // Errors of the last save describe the old values.
    setSubmitErrors(NO_ERRORS)
  }

  const handleFieldChange = (field: EntryField) => (event: FieldChangeEvent) =>
    updateDraftField(field, event.target.value)

  const handleFieldBlur = (field: EntryField) => () => touchField(field)

  const saveDraft = async () => {
    const entryData = toEntryData(draft)
    if (entry) {
      await updateEntry(entry, entryData)
      return
    }
    await createEntry(entryData)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouchedFields(ALL_FIELDS)
    fields.touchAllRows()
    if (hasProblems) return

    setIsSaving(true)
    setSubmitErrors(NO_ERRORS)
    try {
      await saveDraft()
      onDone()
    } catch (error) {
      setSubmitErrors(mapEntryFormError(error))
      setIsSaving(false)
    }
  }

  return {
    draft,
    labelSuggestions,
    formError: submitErrors.formError,
    isSaving,
    fieldStates: {
      name: getFieldState('name'),
      label: getFieldState('label'),
      url: getFieldState('url'),
      note: getFieldState('note'),
    },
    fieldsEditor: fields.editor,
    handleFieldChange,
    handleFieldBlur,
    handleSubmit,
  }
}
