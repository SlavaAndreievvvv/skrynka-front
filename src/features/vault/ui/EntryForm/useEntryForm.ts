import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  findEntryProblems,
  getBuiltInFields,
  getEntryTemplate,
  type BuiltInField,
  type EntryField,
  type VaultEntry,
} from '#core/vault/index.ts'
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

const BUILT_IN_FIELDS: readonly BuiltInField[] = ['username', 'value']
const isBuiltInField = (field: EntryField): field is BuiltInField => field === 'username' || field === 'value'

const NO_ERRORS: EntryFormErrors = { fieldErrors: {} }
const NO_TOUCHED_FIELDS: ReadonlySet<TouchableField> = new Set()
const ALL_FIELDS: ReadonlySet<TouchableField> = new Set(['name', 'label', 'username', 'url', 'value', 'fields', 'note'])

type FieldChangeEvent = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
type ValueFocusTarget = 'value' | 'reveal'

interface EntryFormOptions {
  /** `null` creates a new entry. */
  entry: VaultEntry | null
  onDone: () => void
}

/** Row ids only key React elements: unique within the page is enough, so a plain counter. */
let lastRowId = 0
const createRowId = () => ++lastRowId

/** The value of an existing entry stays hidden until the user asks to see it. */
export const useEntryForm = ({ entry, onDone }: EntryFormOptions) => {
  const { usedLabels, createEntry, updateEntry } = useVault()
  const [draft, setDraft] = useState<EntryDraft>(() => buildEntryDraft(entry, createRowId))
  const [touchedFields, setTouchedFields] = useState(NO_TOUCHED_FIELDS)
  const [isValueRevealed, setIsValueRevealed] = useState(entry === null)
  const [valueFocusTarget, setValueFocusTarget] = useState<ValueFocusTarget | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [submitErrors, setSubmitErrors] = useState<EntryFormErrors>(NO_ERRORS)
  // A row the user has typed into (or that was filled on opening) stays until the form closes, see getBuiltInFields.
  const [typedBuiltIns, setTypedBuiltIns] = useState<ReadonlySet<BuiltInField>>(
    () => new Set(BUILT_IN_FIELDS.filter((field) => draft[field] !== '')),
  )
  const labelSuggestions = useMemo(() => buildLabelSuggestions(usedLabels), [usedLabels])
  const problems = useMemo(() => findEntryProblems(draft), [draft])
  const template = getEntryTemplate(draft.label)
  const text = getMessages().vault
  const valueLabel = text.valueLabels[template.valueKind ?? 'value']
  const listError = touchedFields.has('fields') && problems.fields ? getEntryProblemMessage('fields', problems.fields) : undefined
  const fields = useCustomFieldsEditor({
    rows: draft.fields,
    updateRows: (update) => setDraft((previous) => ({ ...previous, fields: update(previous.fields) })),
    createRowId,
    listError,
  })
  const hasProblems = Object.keys(problems).length > 0 || fields.hasRowProblems
  const builtInFields = new Set(getBuiltInFields(draft, typedBuiltIns))

  const getFieldState = (field: EntryField) => {
    const feedback = getEntryFieldFeedback({ field, draft, problems, touchedFields })
    const shownName = field === 'value' ? valueLabel : undefined
    const liveError = feedback.problem && getEntryProblemMessage(field, feedback.problem, shownName)
    return { error: submitErrors.fieldErrors[field] ?? liveError, isValid: feedback.isValid }
  }

  const touchField = (field: TouchableField) => {
    setTouchedFields((previous) => (previous.has(field) ? previous : new Set([...previous, field])))
  }

  const updateDraftField = (field: EntryField, fieldText: string) => {
    if (isBuiltInField(field) && fieldText !== '' && !typedBuiltIns.has(field)) {
      setTypedBuiltIns((previous) => new Set([...previous, field]))
    }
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

  // The clicked control unmounts, so focus goes to its counterpart instead of <body>.
  const revealValue = () => {
    setIsValueRevealed(true)
    setValueFocusTarget('value')
  }

  const hideValue = () => {
    setIsValueRevealed(false)
    setValueFocusTarget('reveal')
  }

  const applyGeneratedPassword = (password: string) => {
    updateDraftField('value', password)
    touchField('value')
    setIsValueRevealed(true)
  }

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

  const valueState = getFieldState('value')
  const hasValueError = valueState.error !== undefined
  return {
    draft,
    labelSuggestions,
    formError: submitErrors.formError,
    isSaving,
    fieldStates: {
      name: getFieldState('name'),
      label: getFieldState('label'),
      username: getFieldState('username'),
      url: getFieldState('url'),
      value: valueState,
      note: getFieldState('note'),
    },
    fieldsEditor: fields.editor,
    valueKind: template.valueKind,
    valueLabel,
    // Rows by type (a card has no username or website); a filled one stays whatever the type becomes.
    builtInFields,
    canGeneratePassword: builtInFields.has('value') && (template.valueKind === 'password' || template.valueKind === 'value'),
    // A value with an error stays visible: the user has to see what to fix.
    isValueShown: isValueRevealed || hasValueError,
    canHideValue: !hasValueError,
    valueFocusTarget,
    handleFieldChange,
    handleFieldBlur,
    revealValue,
    hideValue,
    applyGeneratedPassword,
    handleSubmit,
  }
}
