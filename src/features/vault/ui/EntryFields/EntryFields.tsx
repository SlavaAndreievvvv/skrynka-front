import { buildEnvFile, type VaultEntry } from '#core/vault/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { useEntryFields } from './useEntryFields.ts'
import styles from './EntryFields.module.css'

const ENV_LABEL = 'env'

interface EntryFieldsProps {
  entry: Pick<VaultEntry, 'label' | 'fields'>
  /** Copies through the clearing clipboard (30 s). */
  onCopy: (copiedText: string) => void
}

/** The entry's fields: every value hidden until revealed, never put into an attribute. */
export const EntryFields = ({ entry, onCopy }: EntryFieldsProps) => {
  const view = useEntryFields()
  const text = getMessages().vault

  if (entry.fields.length === 0) return null
  const isEnv = entry.label.trim().toLowerCase() === ENV_LABEL
  return (
    <div className={styles.fields}>
      <dl className={styles.list}>
        {entry.fields.map((field, fieldIndex) => {
          // Fields have no ids; EntryRow remounts this list after a save, so a position is stable here.
          const rowKey = `field-${fieldIndex}`
          const isShown = view.isRevealed(rowKey)
          return (
            <div key={rowKey} className={styles.field}>
              <dt className={styles.name}>{field.name}</dt>
              <dd className={styles.value} data-hidden={!isShown}>
                {isShown ? field.value : text.hiddenValue}
              </dd>
              <dd className={styles.actions}>
                <IconButton
                  icon={isShown ? 'eyeOff' : 'eye'}
                  label={isShown ? text.hideValue : text.showValue}
                  size="sm"
                  onClick={() => view.toggleReveal(rowKey)}
                />
                <IconButton icon="copy" label={text.copyFieldButton(field.name)} size="sm" onClick={() => onCopy(field.value)} />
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
          onClick={() => onCopy(buildEnvFile(entry.fields))}
        >
          {text.copyAsEnvButton}
        </Button>
      )}
    </div>
  )
}
