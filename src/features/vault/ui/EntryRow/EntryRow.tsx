import { clsx } from 'clsx'
import { useCallback, useId, useRef, useState } from 'react'
import { CLIPBOARD_CLEAR_MS } from '#core/clipboard/index.ts'
import type { VaultEntry } from '#core/vault/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Dialog } from '#ui/Dialog/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { focusMenuTrigger, useMenuDismiss } from '../../hooks/useMenuDismiss.ts'
import { useVault } from '../../hooks/useVault.ts'
import { EntryForm } from '../EntryForm/index.ts'
import { RemoveEntryDialog } from '../RemoveEntryDialog/index.ts'
import styles from './EntryRow.module.css'

const text = uk.vault

type EntryDialogName = 'edit' | 'remove'

const MS_PER_SECOND = 1000
/** The bar follows the real countdown (seconds left), so it cannot drift from the text. */
const CLIPBOARD_CLEAR_SECONDS = CLIPBOARD_CLEAR_MS / MS_PER_SECOND

interface EntryRowProps {
  entry: VaultEntry
}

/**
 * One entry card. The value is hidden until "Показати" and is never put into
 * an attribute (title, aria-label); revealing is local, so it resets when the
 * card leaves the list. In a narrow card «Редагувати / Видалити» move into the
 * "⋯" menu (Esc, an outside press or a choice closes it).
 */
export function EntryRow({ entry }: EntryRowProps) {
  const { copySecret, clipboardCountdown } = useVault()
  const [isRevealed, setIsRevealed] = useState(false)
  const [hasCopyFailed, setHasCopyFailed] = useState(false)
  const [openedDialog, setOpenedDialog] = useState<EntryDialogName | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)
  const nameId = useId()
  const menuId = useId()
  const isInClipboard = clipboardCountdown !== null && clipboardCountdown.entryId === entry.id
  const isMultiline = isRevealed && entry.value.includes('\n')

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

  function handleMenuToggle() {
    setIsMenuOpen((wasOpen) => !wasOpen)
  }

  const closeMenu = useCallback(() => setIsMenuOpen(false), [])

  function openEditDialog() {
    setOpenedDialog('edit')
  }

  function openRemoveDialog() {
    setOpenedDialog('remove')
  }

  // Focus moves to "⋯" first, so the dialog returns it there when it closes.
  function openDialogFromMenu(dialogName: EntryDialogName) {
    focusMenuTrigger(moreRef)
    closeMenu()
    setOpenedDialog(dialogName)
  }

  function closeDialog() {
    setOpenedDialog(null)
  }

  useMenuDismiss({ containerRef: moreRef, isOpen: isMenuOpen, onDismiss: closeMenu })

  const valueClassName = clsx(styles.value, !isRevealed && styles.isHidden, isMultiline && styles.multiline)
  return (
    <article className={clsx(styles.entry, isMenuOpen && styles.raised)} aria-labelledby={nameId}>
      <header className={styles.head}>
        <h3 id={nameId} className={styles.name}>
          {entry.name}
        </h3>
        <span className={styles.badge}>{entry.label}</span>
        <div className={styles.secondary}>
          <IconButton icon="edit" label={text.editButton} size="sm" onClick={openEditDialog} />
          <IconButton icon="trash" label={text.removeButton} size="sm" tone="danger" onClick={openRemoveDialog} />
        </div>
        <div ref={moreRef} className={styles.more}>
          <IconButton
            icon="more"
            label={text.moreActions}
            size="sm"
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            onClick={handleMenuToggle}
          />
          {isMenuOpen && (
            <div id={menuId} className={styles.menu}>
              <button type="button" className={styles.menuItem} onClick={() => openDialogFromMenu('edit')}>
                <Icon name="edit" />
                {text.editButton}
              </button>
              <button
                type="button"
                className={clsx(styles.menuItem, styles.danger)}
                onClick={() => openDialogFromMenu('remove')}
              >
                <Icon name="trash" />
                {text.removeButton}
              </button>
            </div>
          )}
        </div>
      </header>
      <div className={styles.secret}>
        <div className={valueClassName}>{isRevealed ? entry.value : text.hiddenValue}</div>
        <div className={styles.actions}>
          <Button
            variant="secondary"
            size="sm"
            icon={isRevealed ? 'eyeOff' : 'eye'}
            reservedLabel={isRevealed ? text.showValue : text.hideValue}
            onClick={handleRevealToggle}
          >
            {isRevealed ? text.hideValue : text.showValue}
          </Button>
          <Button variant="secondary" size="sm" icon="copy" onClick={handleCopy}>
            {text.copyValue}
          </Button>
        </div>
      </div>
      {entry.note && <p className={styles.note}>{entry.note}</p>}
      {isInClipboard && (
        // A new copy remounts the status, so screen readers announce «Скопійовано» again.
        <div key={clipboardCountdown.startedAt} className={styles.copied}>
          <p className={styles.copiedText}>
            <Icon name="check" />
            <span role="status">{text.copied}</span>
            {/* Hidden from screen readers: a number changing every second would be read out each time. */}
            <span aria-hidden="true">{text.clipboardClearsIn(clipboardCountdown.secondsLeft)}</span>
          </p>
          <progress
            className={styles.copiedBar}
            value={clipboardCountdown.secondsLeft}
            max={CLIPBOARD_CLEAR_SECONDS}
            aria-hidden="true"
          />
        </div>
      )}
      {hasCopyFailed && (
        <p role="alert" className={styles.copyFailed}>
          <Icon name="alert" />
          {text.copyFailed}
        </p>
      )}
      <Dialog
        isOpen={openedDialog === 'edit'}
        title={text.editTitle}
        closeLabel={uk.app.closeDialog}
        onClose={closeDialog}
      >
        <EntryForm entry={entry} onDone={closeDialog} />
      </Dialog>
      <RemoveEntryDialog entry={entry} isOpen={openedDialog === 'remove'} onClose={closeDialog} />
    </article>
  )
}
