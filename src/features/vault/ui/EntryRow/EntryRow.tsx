import { useEffect, useId, useState } from 'react'
import { CLIPBOARD_CLEAR_MS } from '#core/clipboard/index.ts'
import type { VaultEntry } from '#core/vault/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { useVault } from '../../hooks/useVault.ts'
import { EditEntryButton } from '../EditEntryButton/index.ts'
import { RemoveEntryButton } from '../RemoveEntryButton/index.ts'
import styles from './EntryRow.module.css'

const text = uk.vault
const MS_PER_SECOND = 1000

type CopyStatus = 'idle' | 'copied' | 'failed'

interface EntryRowProps {
  entry: VaultEntry
}

/**
 * One entry. The value is hidden until "Показати" and is never put into an
 * attribute (title, aria-label); revealing is local, so it resets when the
 * row leaves the list.
 */
export function EntryRow({ entry }: EntryRowProps) {
  const { copySecret } = useVault()
  const [isRevealed, setIsRevealed] = useState(false)
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle')
  const nameId = useId()

  function handleRevealToggle() {
    setIsRevealed((wasRevealed) => !wasRevealed)
  }

  async function handleCopy() {
    try {
      await copySecret(entry.value)
      setCopyStatus('copied')
    } catch {
      // The browser refused (permission or unfocused page); the user sees why below.
      setCopyStatus('failed')
    }
  }

  // The "will be cleared in 30 s" notice is wrong once the clipboard is cleared.
  useEffect(() => {
    if (copyStatus === 'idle') return undefined
    const timerHandle = globalThis.setTimeout(() => setCopyStatus('idle'), CLIPBOARD_CLEAR_MS)
    return () => globalThis.clearTimeout(timerHandle)
  }, [copyStatus])

  const copyMessages: Record<CopyStatus, string> = {
    idle: '',
    copied: text.copied(CLIPBOARD_CLEAR_MS / MS_PER_SECOND),
    failed: text.copyFailed,
  }
  return (
    <article className={styles.row} aria-labelledby={nameId}>
      <header className={styles.header}>
        <h3 id={nameId} className={styles.name}>
          {entry.name}
        </h3>
        <span className={styles.label}>{entry.label}</span>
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
      <p role="status" className={styles.copyStatus} data-status={copyStatus}>
        {copyMessages[copyStatus]}
      </p>
    </article>
  )
}
