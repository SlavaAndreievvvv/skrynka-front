import { clsx } from 'clsx'
import { getEntryTemplate, maskCardNumber, type VaultEntry } from '#core/vault/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import styles from './EntryValue.module.css'

interface EntryValueProps {
  entry: Pick<VaultEntry, 'label' | 'value'>
  isRevealed: boolean
  onToggleReveal: () => void
  onCopy: () => void
}

/** The main secret of a card: hidden by default; a card number shows only its last four digits. */
export const EntryValue = ({ entry, isRevealed, onToggleReveal, onCopy }: EntryValueProps) => {
  const text = getMessages().vault

  const isCardNumber = getEntryTemplate(entry.label).valueKind === 'cardNumber'
  const hiddenText = (isCardNumber && maskCardNumber(entry.value)) || text.hiddenValue
  const isMultiline = isRevealed && entry.value.includes('\n')
  const valueClassName = clsx(styles.value, !isRevealed && styles.isHidden, isMultiline && styles.multiline)
  return (
    <div className={styles.secret}>
      <div className={valueClassName}>{isRevealed ? entry.value : hiddenText}</div>
      <div className={styles.actions}>
        <Button
          variant="secondary"
          size="sm"
          icon={isRevealed ? 'eyeOff' : 'eye'}
          reservedLabel={isRevealed ? text.showValue : text.hideValue}
          onClick={onToggleReveal}
        >
          {isRevealed ? text.hideValue : text.showValue}
        </Button>
        <Button variant="secondary" size="sm" icon="copy" onClick={onCopy}>
          {text.copyValue}
        </Button>
      </div>
    </div>
  )
}
