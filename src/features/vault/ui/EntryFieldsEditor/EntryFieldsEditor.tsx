import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Checkbox } from '#ui/Checkbox/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { TextArea } from '#ui/TextArea/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import type { CustomFieldRowState, CustomFieldsEditor } from '../../entities/vaultTypes.ts'
import { useEntryFieldsEditor } from './useEntryFieldsEditor.ts'
import styles from './EntryFieldsEditor.module.css'

const ENV_ROWS = 5
const VALUE_ROWS = 1
const NO_ROW_STATE: CustomFieldRowState = {}

interface EntryFieldsEditorProps {
  editor: CustomFieldsEditor
}

/**
 * Extra fields of an entry. No `type="password"` inputs: a password manager would treat the dialog as a
 * sign-in form (autofill the master password, offer to "update" it with a CVV). A masked row shows dots.
 */
export const EntryFieldsEditor = ({ editor }: EntryFieldsEditorProps) => {
  const view = useEntryFieldsEditor(editor)
  const text = getMessages().vault

  return (
    <fieldset className={styles.editor}>
      <legend className={styles.title}>{text.fieldsTitle}</legend>
      <FormError message={editor.listError} />
      {editor.rows.length > 0 && (
        <ul className={styles.rows}>
          {editor.rows.map((row) => {
            const rowState = editor.rowStates.get(row.rowId) ?? NO_ROW_STATE
            const isMasked = row.isSecret && view.isRowMasked(row.rowId)
            return (
              <li key={row.rowId} className={styles.row} onBlur={() => editor.blurRow(row.rowId)}>
                <TextField
                  label={text.fieldNameLabel}
                  name={`field-name-${row.rowId}`}
                  autoComplete="off"
                  value={row.name}
                  error={rowState.nameError}
                  onChange={(event) => editor.changeRow(row.rowId, { name: event.target.value })}
                />
                {isMasked ? (
                  <div className={styles.maskedValue}>
                    <span className={styles.label}>{text.fieldValueLabel}</span>
                    <span className={styles.masked}>{text.hiddenValue}</span>
                  </div>
                ) : (
                  <TextArea
                    label={text.fieldValueLabel}
                    name={`field-value-${row.rowId}`}
                    rows={VALUE_ROWS}
                    isMonospace={row.isSecret}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    value={row.value}
                    error={rowState.valueError}
                    onChange={(event) => editor.changeRow(row.rowId, { value: event.target.value })}
                  />
                )}
                <div className={styles.rowActions}>
                  {row.isSecret && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={isMasked ? 'eye' : 'eyeOff'}
                      reservedLabel={isMasked ? text.hideValue : text.showValue}
                      onClick={() => view.toggleRowMask(row.rowId)}
                    >
                      {isMasked ? text.showValue : text.hideValue}
                    </Button>
                  )}
                  <Checkbox
                    label={text.secretFieldLabel}
                    name={`field-secret-${row.rowId}`}
                    checked={row.isSecret}
                    onChange={(event) => editor.changeRow(row.rowId, { isSecret: event.target.checked })}
                  />
                  <IconButton
                    icon="trash"
                    label={text.removeFieldButton}
                    size="sm"
                    tone="danger"
                    onClick={() => editor.removeRow(row.rowId)}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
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
    </fieldset>
  )
}
