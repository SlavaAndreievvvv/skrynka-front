import { useId, useRef, useState } from 'react'
import type { VaultEntry } from '#core/vault/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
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
  const popoverRef = useRef<HTMLDivElement>(null)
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
      setHasCopyFailed(true)
    }
  }

  function handleMenuToggle() {
    if (popoverRef.current?.hasAttribute('open')) {
      popoverRef.current.hidePopover()
    } else {
      popoverRef.current?.showPopover()
    }
  }

  function handleMenuClose() {
    popoverRef.current?.hidePopover()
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
          <div className={styles.moreMenu}>
            <IconButton
              icon="more"
              label={text.moreActions}
              onClick={handleMenuToggle}
            />
            <div
              ref={popoverRef}
              popover="auto"
              className={styles.popover}
            >
              <button
                type="button"
                className={styles.popoverItem}
                onClick={() => {
                  setIsRevealed(!isRevealed)
                  handleMenuClose()
                }}
              >
                <Icon name={isRevealed ? 'eyeOff' : 'eye'} />
                {isRevealed ? text.hideValue : text.showValue}
              </button>
              <button
                type="button"
                className={styles.popoverItem}
                onClick={() => {
                  handleCopy()
                  handleMenuClose()
                }}
              >
                <Icon name="copy" />
                {text.copyValue}
              </button>
              <EditEntryButton entry={entry} variant="popover" onClose={handleMenuClose} />
              <RemoveEntryButton entry={entry} variant="popover" onClose={handleMenuClose} />
            </div>
          </div>
        </div>
      </header>
      <div className={styles.secret}>
        <div className={styles.secretContent}>
          {isRevealed ? (
            <code className={styles.value}>{entry.value}</code>
          ) : (
            <span className={styles.masked}>{text.hiddenValue}</span>
          )}
        </div>
        <div className={styles.actions}>
          <Button variant="secondary" size="sm" onClick={handleRevealToggle}>
            {isRevealed ? text.hideValue : text.showValue}
          </Button>
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            {text.copyValue}
          </Button>
        </div>
      </div>
      {entry.note && <p className={styles.note}>{entry.note}</p>}
      {isInClipboard && (
        <div className={styles.copyStatus}>
          <span role="status">{text.copied}</span>
          <div
            className={styles.copyBar}
            style={{
              animationDuration: `${clipboardCountdown.secondsLeft}s`,
            }}
          />
        </div>
      )}
      {hasCopyFailed && (
        <p role="alert" className={styles.copyFailed}>
          {text.copyFailed}
        </p>
      )}
    </article>
  )
}
