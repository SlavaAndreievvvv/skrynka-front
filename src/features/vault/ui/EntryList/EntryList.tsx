import { useId } from 'react'
import { formatEntryCount, getErrorMessage, uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { useVault } from '../../hooks/useVault.ts'
import { EntryRow } from '../EntryRow/index.ts'
import styles from './EntryList.module.css'

const text = uk.vault

/** The entries that match the current filter, plus loading / error / empty states. */
export function EntryList() {
  const { state, visibleEntries, reload } = useVault()
  const titleId = useId()
  const isFirstLoad = state.loadStatus === 'loading' && state.entries.length === 0

  if (isFirstLoad) {
    return (
      <p role="status" className={styles.message}>
        {text.loading}
      </p>
    )
  }
  if (state.loadStatus === 'failed') {
    return (
      <div role="alert" className={styles.failure}>
        <p>{text.loadFailed}</p>
        <p>{getErrorMessage(state.loadError)}</p>
        <Button variant="secondary" onClick={reload}>
          {text.retryButton}
        </Button>
      </div>
    )
  }

  const hasEntries = state.entries.length > 0
  const hasUnreadable = state.unreadableCount > 0
  const isLoading = state.loadStatus === 'loading'
  return (
    <section className={styles.list} aria-labelledby={titleId}>
      <header className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {text.title}
        </h2>
        <p className={styles.count}>{formatEntryCount(state.entries.length)}</p>
      </header>
      {hasUnreadable && (
        <p role="alert" className={styles.warning}>
          {text.unreadableEntries(formatEntryCount(state.unreadableCount))}
        </p>
      )}
      {!hasEntries && !isLoading && <p className={styles.message}>{text.empty}</p>}
      {hasEntries && visibleEntries.length === 0 && !isLoading && <p className={styles.message}>{text.noMatches}</p>}
      <ul className={styles.entries}>
        {isLoading && state.entries.length === 0 ? (
          <>
            <li className={styles.skeleton} />
            <li className={styles.skeleton} />
            <li className={styles.skeleton} />
          </>
        ) : (
          visibleEntries.map((entry) => (
            <li key={entry.id}>
              <EntryRow entry={entry} />
            </li>
          ))
        )}
      </ul>
    </section>
  )
}
