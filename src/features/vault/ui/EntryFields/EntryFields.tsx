import { buildEnvFile, getEntryTemplate, type VaultEntry } from '#core/vault/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { VisuallyHidden } from '#ui/VisuallyHidden/index.ts'
import { buildEntryDisplayRows, type EntryDisplayRow } from '../../utils/entryDisplayRows.ts'
import { useEntryFields } from './useEntryFields.ts'
import styles from './EntryFields.module.css'

interface EntryFieldsProps {
  entry: Pick<VaultEntry, 'label' | 'value' | 'username' | 'url' | 'fields'>
  /** Copies through the clearing clipboard (30 s). */
  onCopy: (copiedText: string) => void
}

interface RowTexts {
  hiddenValue: string
  opensInNewTab: string
}

/** Dots (or a card's last digits) while hidden; a safe website as a link that says it opens a new tab. */
const renderRowValue = (row: EntryDisplayRow, isShown: boolean, texts: RowTexts) => {
  if (!isShown) return row.hiddenText ?? texts.hiddenValue
  const entryLink = row.link
  if (!entryLink) return row.value
  return (
    <a className={styles.link} href={entryLink.href} target="_blank" rel="noopener noreferrer">
      {entryLink.host}
      <Icon name="external" />
      <VisuallyHidden>{texts.opensInNewTab}</VisuallyHidden>
    </a>
  )
}

/** Every field of a card in one list: username, main value, website, custom fields. Secrets never go into attributes. */
export const EntryFields = ({ entry, onCopy }: EntryFieldsProps) => {
  const view = useEntryFields()
  const text = getMessages().vault

  const rows = buildEntryDisplayRows(entry, {
    username: text.entryFieldNames.username,
    url: text.entryFieldNames.url,
    valueLabels: text.valueLabels,
  })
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
                {renderRowValue(row, isShown, text)}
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
                {row.isCopyable && (
                  <IconButton icon="copy" label={text.copyFieldButton(row.name)} size="sm" onClick={() => onCopy(row.value)} />
                )}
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
