import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Checkbox } from '#ui/Checkbox/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { TextArea } from '#ui/TextArea/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import type { CustomFieldsEditor } from '../../entities/vaultTypes.ts'
import { useEntryFieldsEditor } from './useEntryFieldsEditor.ts'
import styles from './EntryFieldsEditor.module.css'

const ENV_ROWS = 5

interface EntryFieldsEditorProps {
  editor: CustomFieldsEditor
}

/** Extra fields of an entry; secret values are masked inputs until revealed per row. */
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
            const rowState = editor.rowStates.get(row.rowId)
            const isMasked = row.isSecret && !view.isRowRevealed(row.rowId)
            return (
              <li key={row.rowId} className={styles.row} onBlur={() => editor.blurRow(row.rowId)}>
                <TextField
                  label={text.fieldNameLabel}
                  name={`field-name-${row.rowId}`}
                  autoComplete="off"
                  value={row.name}
                  error={rowState?.nameError}
                  onChange={(event) => editor.changeRow(row.rowId, { name: event.target.value })}
                />
                <TextField
                  label={text.fieldValueLabel}
                  name={`field-value-${row.rowId}`}
                  type={isMasked ? 'password' : 'text'}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value={row.value}
                  error={rowState?.valueError}
                  onChange={(event) => editor.changeRow(row.rowId, { value: event.target.value })}
                  trailing={
                    row.isSecret && (
                      <IconButton
                        icon={isMasked ? 'eye' : 'eyeOff'}
                        label={isMasked ? text.showValue : text.hideValue}
                        size="sm"
                        onClick={() => view.toggleRowReveal(row.rowId)}
                      />
                    )
                  }
                />
                <div className={styles.rowActions}>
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
