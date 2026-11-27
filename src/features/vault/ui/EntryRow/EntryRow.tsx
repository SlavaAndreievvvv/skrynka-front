import { clsx } from 'clsx'
import { useId } from 'react'
import { CLIPBOARD_CLEAR_MS } from '#core/clipboard/index.ts'
import { buildEntryLink, maskUrlPassword, type VaultEntry } from '#core/vault/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Dialog } from '#ui/Dialog/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import { EntryForm } from '../EntryForm/index.ts'
import { RemoveEntryDialog } from '../RemoveEntryDialog/index.ts'
import { useEntryActions } from './useEntryActions.ts'
import { useEntryMenu } from './useEntryMenu.ts'
import styles from './EntryRow.module.css'

const MS_PER_SECOND = 1000
const CLIPBOARD_CLEAR_SECONDS = CLIPBOARD_CLEAR_MS / MS_PER_SECOND

interface EntryRowProps {
  entry: VaultEntry
}

/** One entry card. The value is never put into an attribute (title, aria-label). */
export const EntryRow = ({ entry }: EntryRowProps) => {
  const actions = useEntryActions(entry)
  const { menuContainerRef, ...menu } = useEntryMenu()
  const nameId = useId()
  const menuId = useId()
  const { isRevealed, clipboardCountdown } = actions
  const messages = getMessages()
  const text = messages.vault

  const entryLink = buildEntryLink(entry.url)
  const hasLoginRow = Boolean(entry.username || entry.url)
  const valueClassName = clsx(styles.value, !isRevealed && styles.isHidden, actions.isMultiline && styles.multiline)
  return (
    <article className={clsx(styles.entry, menu.isMenuOpen && styles.raised)} aria-labelledby={nameId}>
      <header className={styles.head}>
        <h3 id={nameId} className={styles.name}>
          {entry.name}
        </h3>
        <span className={styles.badge}>{entry.label}</span>
        <div className={styles.secondary}>
          <IconButton icon="edit" label={text.editButton} size="sm" onClick={() => actions.openDialog('edit')} />
          <IconButton
            icon="trash"
            label={text.removeButton}
            size="sm"
            tone="danger"
            onClick={() => actions.openDialog('remove')}
          />
        </div>
        <div ref={menuContainerRef} className={styles.more}>
          <IconButton
            icon="more"
            label={text.moreActions}
            size="sm"
            aria-expanded={menu.isMenuOpen}
            aria-controls={menuId}
            onClick={menu.toggleMenu}
          />
          {menu.isMenuOpen && (
            <div id={menuId} className={styles.menu}>
              <button
                type="button"
                className={styles.menuItem}
                onClick={() => menu.chooseMenuItem(() => actions.openDialog('edit'))}
              >
                <Icon name="edit" />
                {text.editButton}
              </button>
              <button
                type="button"
                className={clsx(styles.menuItem, styles.danger)}
                onClick={() => menu.chooseMenuItem(() => actions.openDialog('remove'))}
              >
                <Icon name="trash" />
                {text.removeButton}
              </button>
            </div>
          )}
        </div>
      </header>
      {hasLoginRow && (
        <div className={styles.login}>
          {entry.username && (
            <span className={styles.username}>
              <Icon name="user" />
              <span className={styles.loginText}>{entry.username}</span>
              <IconButton icon="copy" label={text.copyUsername} size="sm" onClick={actions.copyUsername} />
            </span>
          )}
          {entryLink && (
            <a className={styles.website} href={entryLink.href} target="_blank" rel="noopener noreferrer">
              <Icon name="globe" />
              <span className={styles.loginText}>{entryLink.host}</span>
              <span className={styles.visuallyHidden}>{text.opensInNewTab}</span>
            </a>
          )}
          {!entryLink && entry.url && (
            <span className={styles.website}>
              <Icon name="globe" />
              <span className={styles.loginText}>{maskUrlPassword(entry.url)}</span>
            </span>
          )}
        </div>
      )}
      <div className={styles.secret}>
        <div className={valueClassName}>{isRevealed ? entry.value : text.hiddenValue}</div>
        <div className={styles.actions}>
          <Button
            variant="secondary"
            size="sm"
            icon={isRevealed ? 'eyeOff' : 'eye'}
            reservedLabel={isRevealed ? text.showValue : text.hideValue}
            onClick={actions.toggleReveal}
          >
            {isRevealed ? text.hideValue : text.showValue}
          </Button>
          <Button variant="secondary" size="sm" icon="copy" onClick={actions.copyValue}>
            {text.copyValue}
          </Button>
        </div>
      </div>
      {entry.note && <p className={styles.note}>{entry.note}</p>}
      {clipboardCountdown && (
        // Remounted on a new copy, so «Скопійовано» is announced again.
        <div key={clipboardCountdown.startedAt} className={styles.copied}>
          <p className={styles.copiedText}>
            <Icon name="check" />
            <span role="status">{text.copied}</span>
            {/* A number changing every second would be read out each time. */}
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
      {actions.hasCopyFailed && (
        <p role="alert" className={styles.copyFailed}>
          <Icon name="alert" />
          {text.copyFailed}
        </p>
      )}
      <Dialog
        isOpen={actions.openedDialog === 'edit'}
        title={text.editTitle}
        closeLabel={messages.app.closeDialog}
        onClose={actions.closeDialog}
      >
        <EntryForm entry={entry} onDone={actions.closeDialog} />
      </Dialog>
      <RemoveEntryDialog entry={entry} isOpen={actions.openedDialog === 'remove'} onClose={actions.closeDialog} />
    </article>
  )
}
