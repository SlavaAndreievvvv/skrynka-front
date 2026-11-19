import { useId, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { findEntryProblems, type EntryField, type VaultEntry } from '#core/vault/index.ts'
import { getEntryProblemMessage, uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { DialogBody } from '#ui/DialogBody/index.ts'
import { DialogFooter } from '#ui/DialogFooter/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { TextArea } from '#ui/TextArea/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import type { EntryDraft, EntryFormErrors } from '../../entities/vaultTypes.ts'
import { useVault } from '../../hooks/useVault.ts'
import {
  buildEntryDraft,
  buildLabelSuggestions,
  getEntryFieldFeedback,
  mapEntryFormError,
} from '../../utils/entryForm.ts'
import { PasswordGenerator } from '../PasswordGenerator/index.ts'
import styles from './EntryForm.module.css'

const text = uk.vault
const fieldNames = uk.vault.entryFieldNames
const NO_ERRORS: EntryFormErrors = { fieldErrors: {} }
const NO_TOUCHED_FIELDS: ReadonlySet<EntryField> = new Set()
const ALL_FIELDS: ReadonlySet<EntryField> = new Set(['name', 'label', 'value', 'note'])
const VALUE_ROWS = 3
const NOTE_ROWS = 2

type FieldChangeEvent = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
/** Which value control gets focus after the user shows or hides the value. */
type ValueFocusTarget = 'value' | 'reveal'

interface EntryFormProps {
  /** `null` creates a new entry. */
  entry: VaultEntry | null
  /** Called after a successful save and on cancel. */
  onDone: () => void
}

/**
 * Create / edit form. Controlled: the decrypted value is already in memory for
 * rendering, and it reaches the server only through vault.create/update
 * (encrypted by the session). The value of an existing entry stays hidden
 * until the user asks to see it. A field is checked once it is left, then on
 * every keystroke (problems come from core: findEntryProblems).
 */
export function EntryForm({ entry, onDone }: EntryFormProps) {
  const { usedLabels, createEntry, updateEntry } = useVault()
  const [draft, setDraft] = useState<EntryDraft>(() => buildEntryDraft(entry))
  const [touchedFields, setTouchedFields] = useState(NO_TOUCHED_FIELDS)
  const [isValueRevealed, setIsValueRevealed] = useState(entry === null)
  const [valueFocusTarget, setValueFocusTarget] = useState<ValueFocusTarget | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [submitErrors, setSubmitErrors] = useState<EntryFormErrors>(NO_ERRORS)
  const labelListId = useId()
  const labelSuggestions = useMemo(() => buildLabelSuggestions(usedLabels), [usedLabels])
  const problems = useMemo(() => findEntryProblems(draft), [draft])
  const hasProblems = Object.keys(problems).length > 0

  function getFieldState(field: EntryField) {
    const feedback = getEntryFieldFeedback({ field, draft, problems, touchedFields })
    const liveError = feedback.problem && getEntryProblemMessage(field, feedback.problem)
    return { error: submitErrors.fieldErrors[field] ?? liveError, isValid: feedback.isValid }
  }

  function touchField(field: EntryField) {
    setTouchedFields((previous) => (previous.has(field) ? previous : new Set([...previous, field])))
  }

  function updateDraftField(field: EntryField, fieldText: string) {
    setDraft((previous) => ({ ...previous, [field]: fieldText }))
    // Errors of the last save attempt describe the old values.
    setSubmitErrors(NO_ERRORS)
  }

  function handleFieldChange(field: EntryField) {
    return (event: FieldChangeEvent) => updateDraftField(field, event.target.value)
  }

  function handleFieldBlur(field: EntryField) {
    return () => touchField(field)
  }

  // The clicked control unmounts, so focus moves to its counterpart instead of falling to <body>.
  function revealValue() {
    setIsValueRevealed(true)
    setValueFocusTarget('value')
  }

  function hideValue() {
    setIsValueRevealed(false)
    setValueFocusTarget('reveal')
  }

  function handleGenerate(password: string) {
    updateDraftField('value', password)
    touchField('value')
    setIsValueRevealed(true)
  }

  async function saveDraft() {
    if (entry) {
      await updateEntry(entry.id, draft)
      return
    }
    await createEntry(draft)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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

  const nameState = getFieldState('name')
  const labelState = getFieldState('label')
  const valueState = getFieldState('value')
  const noteState = getFieldState('note')
  const hasValueError = valueState.error !== undefined
  // A value with an error stays visible: the user has to see what to fix.
  const shouldShowValue = isValueRevealed || hasValueError
  const canHideValue = !hasValueError
  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <DialogBody>
        <FormError message={submitErrors.formError} />
        <TextField
          label={fieldNames.name}
          name="name"
          autoComplete="off"
          value={draft.name}
          error={nameState.error}
          isValid={nameState.isValid}
          onChange={handleFieldChange('name')}
          onBlur={handleFieldBlur('name')}
        />
        <TextField
          label={fieldNames.label}
          name="label"
          autoComplete="off"
          list={labelListId}
          hint={text.labelHint}
          value={draft.label}
          error={labelState.error}
          isValid={labelState.isValid}
          onChange={handleFieldChange('label')}
          onBlur={handleFieldBlur('label')}
        />
        <datalist id={labelListId}>
          {labelSuggestions.map((label) => (
            <option key={label} value={label} />
          ))}
        </datalist>
        {shouldShowValue ? (
          <div className={styles.shownValue}>
            <TextArea
              label={fieldNames.value}
              name="value"
              rows={VALUE_ROWS}
              isMonospace
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              autoFocus={valueFocusTarget === 'value'}
              value={draft.value}
              error={valueState.error}
              isValid={valueState.isValid}
              onChange={handleFieldChange('value')}
              onBlur={handleFieldBlur('value')}
            />
            {canHideValue && (
              <Button variant="ghost" size="sm" icon="eyeOff" className={styles.hideValue} onClick={hideValue}>
                {text.hideValue}
              </Button>
            )}
          </div>
        ) : (
          <div className={styles.hiddenValue}>
            <span className={styles.hiddenValueLabel}>{fieldNames.value}</span>
            <div className={styles.maskedControl}>
              <span className={styles.masked}>{text.hiddenValue}</span>
              <IconButton
                icon="eye"
                label={text.revealToEdit}
                size="sm"
                autoFocus={valueFocusTarget === 'reveal'}
                onClick={revealValue}
              />
            </div>
          </div>
        )}
        <PasswordGenerator onGenerate={handleGenerate} />
        <TextArea
          label={fieldNames.note}
          name="note"
          rows={NOTE_ROWS}
          value={draft.note}
          error={noteState.error}
          isValid={noteState.isValid}
          onChange={handleFieldChange('note')}
          onBlur={handleFieldBlur('note')}
        />
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onClick={onDone}>
          {text.cancelButton}
        </Button>
        <Button type="submit" isBusy={isSaving} busyLabel={text.saveBusy}>
          {text.saveButton}
        </Button>
      </DialogFooter>
    </form>
  )
}
