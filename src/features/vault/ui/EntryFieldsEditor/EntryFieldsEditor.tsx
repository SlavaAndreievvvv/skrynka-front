import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { TextArea } from '#ui/TextArea/index.ts'
import { VisuallyHidden } from '#ui/VisuallyHidden/index.ts'
import type { CustomFieldRowState, CustomFieldsEditor } from '../../entities/vaultTypes.ts'
import { PasswordGenerator } from '../PasswordGenerator/index.ts'
import { useEntryFieldsEditor } from './useEntryFieldsEditor.ts'
import styles from './EntryFieldsEditor.module.css'

const ENV_ROWS = 5
/** A value grows with its lines (a private key) up to this; one line by default. */
const MAX_VALUE_ROWS = 8
const NO_ROW_STATE: CustomFieldRowState = {}

interface EntryFieldsEditorProps {
  editor: CustomFieldsEditor
}

/**
 * The entry's fields: the name sits where a label would, the value under it, a password generator per row.
 * Every value is a secret: a saved one shows dots until revealed — never in a `type="password"` input (a password
 * manager would treat the dialog as a sign-in form: autofill the master password, "update" it with a CVV).
 */
export const EntryFieldsEditor = ({ editor }: EntryFieldsEditorProps) => {
  const view = useEntryFieldsEditor(editor)
  const text = getMessages().vault

  return (
    <>
      <FormError message={editor.listError} />
      {editor.rows.map((row) => {
        const rowState = editor.rowStates.get(row.rowId) ?? NO_ROW_STATE
        // A value with an error stays visible: the user has to see what to fix.
        const isMasked = view.isRowMasked(row.rowId) && !rowState.valueError
        const valueRows = Math.min(MAX_VALUE_ROWS, row.value.split('\n').length)
        const nameErrorId = `field-name-error-${row.rowId}`
        return (
          <div key={row.rowId} className={styles.row} onBlur={() => editor.blurRow(row.rowId)}>
            <div className={styles.head}>
              <label className={styles.nameField}>
                <VisuallyHidden>{text.fieldNameLabel}</VisuallyHidden>
                <input
                  className={styles.name}
                  name={`field-name-${row.rowId}`}
                  placeholder={text.fieldNameLabel}
                  autoComplete="off"
                  value={row.name}
                  aria-invalid={rowState.nameError ? true : undefined}
                  aria-describedby={rowState.nameError ? nameErrorId : undefined}
                  onChange={(event) => editor.changeRow(row.rowId, { name: event.target.value })}
                />
              </label>
              <div className={styles.tools}>
                <IconButton
                  icon={isMasked ? 'eye' : 'eyeOff'}
                  label={isMasked ? text.showValue : text.hideValue}
                  size="sm"
                  onClick={() => view.toggleRowMask(row.rowId)}
                />
                <IconButton
                  icon="key"
                  label={text.generateFieldButton}
                  size="sm"
                  aria-expanded={view.isGeneratorOpen(row.rowId)}
                  onClick={() => view.toggleGenerator(row.rowId)}
                />
                <IconButton
                  icon="trash"
                  label={text.removeFieldButton}
                  size="sm"
                  tone="danger"
                  onClick={() => editor.removeRow(row.rowId)}
                />
              </div>
            </div>
            {rowState.nameError && (
              <p id={nameErrorId} className={styles.error}>
                <Icon name="alert" />
                {rowState.nameError}
              </p>
            )}
            {isMasked ? (
              <span className={styles.masked}>
                <VisuallyHidden>{row.name || text.fieldValueLabel}: </VisuallyHidden>
                {text.hiddenValue}
              </span>
            ) : (
              <TextArea
                label={row.name || text.fieldValueLabel}
                isLabelHidden
                name={`field-value-${row.rowId}`}
                rows={valueRows}
                isMonospace
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                value={row.value}
                error={rowState.valueError}
                onChange={(event) => editor.changeRow(row.rowId, { value: event.target.value })}
              />
            )}
            {view.isGeneratorOpen(row.rowId) && (
              <PasswordGenerator onGenerate={(password) => view.applyGeneratedPassword(row.rowId, password)} />
            )}
          </div>
        )
      })}
      <div className={styles.actions}>
        <Button variant="ghost" size="sm" icon="plus" onClick={editor.addRow}>
          {text.addFieldButton}
        </Button>
        <Button variant="ghost" size="sm" icon="upload" aria-expanded={view.isPasteOpen} onClick={view.togglePaste}>
          {text.pasteEnvButton}
        </Button>
      </div>
      {view.isPasteOpen && (
        <div className={styles.paste}>
          <TextArea
            label={text.pasteEnvLabel}
            name="env-text"
            hint={text.pasteEnvHint}
            rows={ENV_ROWS}
            isMonospace
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={view.envText}
            error={view.pasteError}
            onChange={view.changeEnvText}
          />
          <Button variant="secondary" size="sm" onClick={view.applyEnvText}>
            {text.applyEnvButton}
          </Button>
        </div>
      )}
    </>
  )
}
