import { useId } from 'react'
import type { VaultEntry } from '#core/vault/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { DialogBody } from '#ui/DialogBody/index.ts'
import { DialogFooter } from '#ui/DialogFooter/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { TextArea } from '#ui/TextArea/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import { EntryFieldsEditor } from '../EntryFieldsEditor/index.ts'
import { EntryValueInput } from '../EntryValueInput/index.ts'
import { PasswordGenerator } from '../PasswordGenerator/index.ts'
import { useEntryForm } from './useEntryForm.ts'
import styles from './EntryForm.module.css'

const NOTE_ROWS = 3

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
        {/* The website describes the entry, like its type; it is not one of its secrets. */}
        <div className={styles.typeRow}>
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
        </div>
        <fieldset className={styles.fields}>
          <legend className={styles.fieldsTitle}>{text.fieldsTitle}</legend>
          {/* autoComplete="off": the browser must not fill in the owner's own sign-in here. */}
          {form.builtInFields.has('username') && (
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
          )}
          {form.builtInFields.has('value') && (
            <EntryValueInput
              label={form.valueLabel}
              valueKind={form.valueKind}
              value={draft.value}
              error={fieldStates.value.error}
              isValid={fieldStates.value.isValid}
              isShown={form.isValueShown}
              canHide={form.canHideValue}
              focusTarget={form.valueFocusTarget}
              onChange={form.handleFieldChange('value')}
              onBlur={form.handleFieldBlur('value')}
              onReveal={form.revealValue}
              onHide={form.hideValue}
            />
          )}
          {form.canGeneratePassword && <PasswordGenerator onGenerate={form.applyGeneratedPassword} />}
          <EntryFieldsEditor editor={form.fieldsEditor} />
        </fieldset>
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
