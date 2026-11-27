import { useId } from 'react'
import type { VaultEntry } from '#core/vault/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { DialogBody } from '#ui/DialogBody/index.ts'
import { DialogFooter } from '#ui/DialogFooter/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { TextArea } from '#ui/TextArea/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import { PasswordGenerator } from '../PasswordGenerator/index.ts'
import { useEntryForm } from './useEntryForm.ts'
import styles from './EntryForm.module.css'

const VALUE_ROWS = 3
const NOTE_ROWS = 2

interface EntryFormProps {
  entry: VaultEntry | null
  onDone: () => void
}

/** Values reach the server only encrypted (vault.create/update). */
export const EntryForm = ({ entry, onDone }: EntryFormProps) => {
  const form = useEntryForm({ entry, onDone })
  const labelListId = useId()
  const { draft, fieldStates } = form
  const text = getMessages().vault
  const fieldNames = text.entryFieldNames

  return (
    <form className={styles.form} noValidate onSubmit={form.handleSubmit}>
      <DialogBody>
        <FormError message={form.formError} />
        <TextField
          label={fieldNames.name}
          name="name"
          autoComplete="off"
          value={draft.name}
          error={fieldStates.name.error}
          isValid={fieldStates.name.isValid}
          onChange={form.handleFieldChange('name')}
          onBlur={form.handleFieldBlur('name')}
        />
        <TextField
          label={fieldNames.label}
          name="label"
          autoComplete="off"
          list={labelListId}
          hint={text.labelHint}
          value={draft.label}
          error={fieldStates.label.error}
          isValid={fieldStates.label.isValid}
          onChange={form.handleFieldChange('label')}
          onBlur={form.handleFieldBlur('label')}
        />
        <datalist id={labelListId}>
          {form.labelSuggestions.map((label) => (
            <option key={label} value={label} />
          ))}
        </datalist>
        {/* autoComplete="off": the browser must not fill in the owner's own sign-in here. */}
        <TextField
          label={fieldNames.username}
          name="username"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={draft.username}
          error={fieldStates.username.error}
          isValid={fieldStates.username.isValid}
          onChange={form.handleFieldChange('username')}
          onBlur={form.handleFieldBlur('username')}
        />
        <TextField
          label={fieldNames.url}
          name="url"
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={text.urlPlaceholder}
          value={draft.url}
          error={fieldStates.url.error}
          isValid={fieldStates.url.isValid}
          onChange={form.handleFieldChange('url')}
          onBlur={form.handleFieldBlur('url')}
        />
        {form.isValueShown ? (
          <div className={styles.shownValue}>
            <TextArea
              label={fieldNames.value}
              name="value"
              rows={VALUE_ROWS}
              isMonospace
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              autoFocus={form.valueFocusTarget === 'value'}
              value={draft.value}
              error={fieldStates.value.error}
              isValid={fieldStates.value.isValid}
              onChange={form.handleFieldChange('value')}
              onBlur={form.handleFieldBlur('value')}
            />
            {form.canHideValue && (
              <Button variant="ghost" size="sm" icon="eyeOff" className={styles.hideValue} onClick={form.hideValue}>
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
                autoFocus={form.valueFocusTarget === 'reveal'}
                onClick={form.revealValue}
              />
            </div>
          </div>
        )}
        <PasswordGenerator onGenerate={form.applyGeneratedPassword} />
        <TextArea
          label={fieldNames.note}
          name="note"
          rows={NOTE_ROWS}
          value={draft.note}
          error={fieldStates.note.error}
          isValid={fieldStates.note.isValid}
          onChange={form.handleFieldChange('note')}
          onBlur={form.handleFieldBlur('note')}
        />
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" onClick={onDone}>
          {text.cancelButton}
        </Button>
        <Button type="submit" isBusy={form.isSaving} busyLabel={text.saveBusy}>
          {text.saveButton}
        </Button>
      </DialogFooter>
    </form>
  )
}
