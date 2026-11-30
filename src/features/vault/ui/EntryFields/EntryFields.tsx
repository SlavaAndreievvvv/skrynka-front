import { buildEnvFile, getEntryTemplate, type VaultEntry } from '#core/vault/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { buildEntryDisplayRows } from '../../utils/entryDisplayRows.ts'
import { useEntryFields } from './useEntryFields.ts'
import styles from './EntryFields.module.css'

interface EntryFieldsProps {
  entry: Pick<VaultEntry, 'label' | 'value' | 'username' | 'fields'>
  /** Copies through the clearing clipboard (30 s). */
  onCopy: (copiedText: string) => void
}

/** Every field of a card in one list: username, main value, custom fields. Secrets never go into attributes. */
export const EntryFields = ({ entry, onCopy }: EntryFieldsProps) => {
  const view = useEntryFields()
  const text = getMessages().vault

  const rows = buildEntryDisplayRows(entry, { username: text.entryFieldNames.username, valueLabels: text.valueLabels })
  if (rows.length === 0) return null
  const isEnv = getEntryTemplate(entry.label).valueKind === null
  return (
    <div className={styles.fields}>
      <dl className={styles.list}>
        {rows.map((row) => {
          const isShown = !row.isSecret || view.isRevealed(row.key)
          return (
            <div key={row.key} className={styles.field}>
              <dt className={styles.name}>{row.name}</dt>
              <dd className={styles.value} data-hidden={!isShown}>
                {isShown ? row.value : (row.hiddenText ?? text.hiddenValue)}
              </dd>
              <dd className={styles.actions}>
                {row.isSecret && (
                  <IconButton
                    icon={isShown ? 'eyeOff' : 'eye'}
                    label={isShown ? text.hideValue : text.showValue}
                    size="sm"
                    onClick={() => view.toggleReveal(row.key)}
                  />
                )}
                <IconButton icon="copy" label={text.copyFieldButton(row.name)} size="sm" onClick={() => onCopy(row.value)} />
              </dd>
            </div>
          )
        })}
      </dl>
      {isEnv && (
        <Button
          variant="secondary"
          size="sm"
          icon="copy"
          className={styles.copyEnv}
          onClick={() => onCopy(buildEnvFile(entry.fields ?? []))}
        >
          {text.copyAsEnvButton}
        </Button>
      )}
    </div>
  )
}
