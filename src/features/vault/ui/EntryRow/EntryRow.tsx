import { useId, useState } from 'react'
import type { VaultEntry } from '#core/vault/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { useVault } from '../../hooks/useVault.ts'
import { EditEntryButton } from '../EditEntryButton/index.ts'
import { RemoveEntryButton } from '../RemoveEntryButton/index.ts'
import styles from './EntryRow.module.css'

const text = uk.vault

interface EntryRowProps {
  entry: VaultEntry
}

/**
 * One entry. The value is hidden until "Показати" and is never put into an
 * attribute (title, aria-label); revealing is local, so it resets when the
 * row leaves the list.
 */
export function EntryRow({ entry }: EntryRowProps) {
  const { copySecret, clipboardCountdown } = useVault()
  const [isRevealed, setIsRevealed] = useState(false)
  const [hasCopyFailed, setHasCopyFailed] = useState(false)
  const nameId = useId()
  const isInClipboard = clipboardCountdown !== null && clipboardCountdown.entryId === entry.id

  function handleRevealToggle() {
    setIsRevealed((wasRevealed) => !wasRevealed)
  }

  async function handleCopy() {
    try {
      await copySecret(entry.id, entry.value)
      setHasCopyFailed(false)
    } catch {
      // The browser refused (permission or unfocused page); the user sees why below.
      setHasCopyFailed(true)
    }
  }

  return (
    <article className={styles.row} aria-labelledby={nameId}>
      <header className={styles.header}>
        <div className={styles.title}>
          <h3 id={nameId} className={styles.name}>
            {entry.name}
          </h3>
          <span className={styles.label}>{entry.label}</span>
        </div>
        <div className={styles.manage}>
          <EditEntryButton entry={entry} />
          <RemoveEntryButton entry={entry} />
        </div>
      </header>
      <div className={styles.secret}>
        {isRevealed ? (
          <code className={styles.value}>{entry.value}</code>
        ) : (
          <span className={styles.masked}>{text.hiddenValue}</span>
        )}
        <div className={styles.actions}>
          <Button variant="secondary" onClick={handleRevealToggle}>
            {isRevealed ? text.hideValue : text.showValue}
          </Button>
          <Button variant="secondary" onClick={handleCopy}>
            {text.copyValue}
          </Button>
        </div>
      </div>
      {entry.note && <p className={styles.note}>{entry.note}</p>}
      {isInClipboard && (
        <p className={styles.copyStatus}>
          <span role="status">{text.copied}</span>{' '}
          {/* Hidden from screen readers: a number changing every second would be read out each time. */}
          <span aria-hidden="true">{text.clipboardClearsIn(clipboardCountdown.secondsLeft)}</span>
        </p>
      )}
      {hasCopyFailed && (
        <p role="alert" className={styles.copyFailed}>
          {text.copyFailed}
        </p>
      )}
    </article>
  )
}
