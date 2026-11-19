import { useId, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import type { VaultEntry } from '#core/vault/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { TextArea } from '#ui/TextArea/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import type { EntryDraft, EntryFormErrors } from '../../entities/vaultTypes.ts'
import { useVault } from '../../hooks/useVault.ts'
import { buildEntryDraft, buildLabelSuggestions, mapEntryFormError } from '../../utils/entryForm.ts'
import { PasswordGenerator } from '../PasswordGenerator/index.ts'
import styles from './EntryForm.module.css'

const text = uk.vault
const fieldNames = uk.vault.entryFieldNames
const NO_ERRORS: EntryFormErrors = { fieldErrors: {} }
const VALUE_ROWS = 3
const NOTE_ROWS = 2

type FieldChangeEvent = ChangeEvent<HTMLInputElement | HTMLTextAreaElement>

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
 * until the user asks to see it.
 */
export function EntryForm({ entry, onDone }: EntryFormProps) {
  const { usedLabels, createEntry, updateEntry } = useVault()
  const [draft, setDraft] = useState<EntryDraft>(() => buildEntryDraft(entry))
  const [isValueRevealed, setIsValueRevealed] = useState(entry === null)
  const [isSaving, setIsSaving] = useState(false)
  const [errors, setErrors] = useState<EntryFormErrors>(NO_ERRORS)
  const labelListId = useId()
  const labelSuggestions = useMemo(() => buildLabelSuggestions(usedLabels), [usedLabels])
  const { fieldErrors } = errors
  const shouldShowValue = isValueRevealed || fieldErrors.value !== undefined

  function updateDraftField(field: keyof EntryDraft, fieldText: string) {
    setDraft((previous) => ({ ...previous, [field]: fieldText }))
  }

  function handleFieldChange(field: keyof EntryDraft) {
    return (event: FieldChangeEvent) => updateDraftField(field, event.target.value)
  }

  function handleValueVisibilityToggle() {
    setIsValueRevealed((wasRevealed) => !wasRevealed)
  }

  function handleGenerate(password: string) {
    updateDraftField('value', password)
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
    setIsSaving(true)
    setErrors(NO_ERRORS)
    try {
      await saveDraft()
      onDone()
    } catch (error) {
      setErrors(mapEntryFormError(error))
      setIsSaving(false)
    }
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit}>
      <FormError message={errors.formError} />
      <TextField
        label={fieldNames.name}
        name="name"
        autoComplete="off"
        value={draft.name}
        error={fieldErrors.name}
        onChange={handleFieldChange('name')}
      />
      <TextField
        label={fieldNames.label}
        name="label"
        autoComplete="off"
        list={labelListId}
        hint={text.labelHint}
        value={draft.label}
        error={fieldErrors.label}
        onChange={handleFieldChange('label')}
      />
      <datalist id={labelListId}>
        {labelSuggestions.map((label) => (
          <option key={label} value={label} />
        ))}
      </datalist>
      {shouldShowValue ? (
        <TextArea
          label={fieldNames.value}
          name="value"
          rows={VALUE_ROWS}
          isMonospace
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={draft.value}
          error={fieldErrors.value}
          onChange={handleFieldChange('value')}
        />
      ) : (
        <div className={styles.hiddenValue}>
          <span className={styles.hiddenValueLabel}>{fieldNames.value}</span>
          <span className={styles.masked}>{text.hiddenValue}</span>
        </div>
      )}
      <div className={styles.valueActions}>
        <Button variant="secondary" onClick={handleValueVisibilityToggle}>
          {shouldShowValue ? text.hideValue : text.revealToEdit}
        </Button>
      </div>
      <PasswordGenerator onGenerate={handleGenerate} />
      <TextArea
        label={fieldNames.note}
        name="note"
        rows={NOTE_ROWS}
        value={draft.note}
        error={fieldErrors.note}
        onChange={handleFieldChange('note')}
      />
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onDone}>
          {text.cancelButton}
        </Button>
        <Button type="submit" isBusy={isSaving} busyLabel={text.saveBusy}>
          {text.saveButton}
        </Button>
      </div>
    </form>
  )
}
