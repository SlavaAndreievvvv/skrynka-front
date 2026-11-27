import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { findEntryProblems, type EntryField, type VaultEntry } from '#core/vault/index.ts'
import { getEntryProblemMessage } from '#i18n/index.ts'
import type { EntryDraft, EntryFormErrors } from '../../entities/vaultTypes.ts'
import { useVault } from '../../hooks/useVault.ts'
import {
  buildEntryDraft,
  buildLabelSuggestions,
  getEntryFieldFeedback,
  mapEntryFormError,
} from '../../utils/entryForm.ts'

const NO_ERRORS: EntryFormErrors = { fieldErrors: {} }
const NO_TOUCHED_FIELDS: ReadonlySet<EntryField> = new Set()
const ALL_FIELDS: ReadonlySet<EntryField> = new Set(['name', 'label', 'username', 'url', 'value', 'note'])

type FieldChangeEvent = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
type ValueFocusTarget = 'value' | 'reveal'

interface EntryFormOptions {
  /** `null` creates a new entry. */
  entry: VaultEntry | null
  onDone: () => void
}

/** The value of an existing entry stays hidden until the user asks to see it. */
export const useEntryForm = ({ entry, onDone }: EntryFormOptions) => {
  const { usedLabels, createEntry, updateEntry } = useVault()
  const [draft, setDraft] = useState<EntryDraft>(() => buildEntryDraft(entry))
  const [touchedFields, setTouchedFields] = useState(NO_TOUCHED_FIELDS)
  const [isValueRevealed, setIsValueRevealed] = useState(entry === null)
  const [valueFocusTarget, setValueFocusTarget] = useState<ValueFocusTarget | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [submitErrors, setSubmitErrors] = useState<EntryFormErrors>(NO_ERRORS)
  const labelSuggestions = useMemo(() => buildLabelSuggestions(usedLabels), [usedLabels])
  const problems = useMemo(() => findEntryProblems(draft), [draft])
  const hasProblems = Object.keys(problems).length > 0

  const getFieldState = (field: EntryField) => {
    const feedback = getEntryFieldFeedback({ field, draft, problems, touchedFields })
    const liveError = feedback.problem && getEntryProblemMessage(field, feedback.problem)
    return { error: submitErrors.fieldErrors[field] ?? liveError, isValid: feedback.isValid }
  }

  const touchField = (field: EntryField) => {
    setTouchedFields((previous) => (previous.has(field) ? previous : new Set([...previous, field])))
  }

  const updateDraftField = (field: EntryField, fieldText: string) => {
    setDraft((previous) => ({ ...previous, [field]: fieldText }))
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
    if (entry) {
      await updateEntry(entry.id, draft)
      return
    }
    await createEntry(draft)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setTouchedFields(ALL_FIELDS)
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
