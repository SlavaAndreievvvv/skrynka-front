import { buildEnvFile, getEntryTemplate, type VaultEntry } from '#core/vault/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { useEntryFields } from './useEntryFields.ts'
import styles from './EntryFields.module.css'

interface EntryFieldsProps {
  entry: Pick<VaultEntry, 'label' | 'fields'>
  /** Copies through the clearing clipboard (30 s), like the main value. */
  onCopy: (copiedText: string) => void
}

/** Extra fields of a card: secret ones hidden until revealed; never put into attributes. */
export const EntryFields = ({ entry, onCopy }: EntryFieldsProps) => {
  const view = useEntryFields()
  const text = getMessages().vault

  const fields = entry.fields ?? []
  if (fields.length === 0) return null
  const isEnv = getEntryTemplate(entry.label).valueKind === null
  return (
    <div className={styles.fields}>
      <dl className={styles.list}>
        {fields.map((field, fieldIndex) => {
          const isShown = !field.isSecret || view.isRevealed(fieldIndex)
          return (
            // Fields have no ids; the list only changes when the entry is saved.
            <div key={fieldIndex} className={styles.field}>
              <dt className={styles.name}>{field.name}</dt>
              <dd className={styles.value} data-hidden={!isShown}>
                {isShown ? field.value : text.hiddenValue}
              </dd>
              <dd className={styles.actions}>
                {field.isSecret && (
                  <IconButton
                    icon={isShown ? 'eyeOff' : 'eye'}
                    label={isShown ? text.hideValue : text.showValue}
                    size="sm"
                    onClick={() => view.toggleReveal(fieldIndex)}
                  />
                )}
                <IconButton
                  icon="copy"
                  label={text.copyFieldButton(field.name)}
                  size="sm"
                  onClick={() => onCopy(field.value)}
                />
              </dd>
            </div>
          )
        })}
      </dl>
      {isEnv && (
        <Button variant="secondary" size="sm" icon="copy" className={styles.copyEnv} onClick={() => onCopy(buildEnvFile(fields))}>
          {text.copyAsEnvButton}
        </Button>
      )}
    </div>
  )
}
