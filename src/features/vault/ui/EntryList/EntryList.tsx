import { clsx } from 'clsx'
import { useId } from 'react'
import { formatEntryCount, getErrorMessage, uk } from '#i18n/index.ts'
import { Banner } from '#ui/Banner/index.ts'
import { Button } from '#ui/Button/index.ts'
import { useVault } from '../../hooks/useVault.ts'
import { EntryRow } from '../EntryRow/index.ts'
import { ListState } from '../ListState/index.ts'
import styles from './EntryList.module.css'

const text = uk.vault
const SKELETON_CARDS = ['first', 'second', 'third'] as const

/** The entries that match the current filter, plus loading / error / empty states. */
export function EntryList() {
  const { state, visibleEntries, reload } = useVault()
  const titleId = useId()
  const isFirstLoad = state.loadStatus === 'loading' && state.entries.length === 0

  if (isFirstLoad) {
    return (
      <div className={styles.list}>
        <p role="status" className={styles.loading}>
          {text.loading}
        </p>
        {SKELETON_CARDS.map((cardKey) => (
          <div key={cardKey} className={styles.skeleton} aria-hidden="true">
            <span className={clsx(styles.skeletonLine, styles.short)} />
            <span className={clsx(styles.skeletonLine, styles.tall)} />
            <span className={clsx(styles.skeletonLine, styles.medium)} />
          </div>
        ))}
      </div>
    )
  }
  if (state.loadStatus === 'failed') {
    return (
      <div role="alert">
        <ListState icon="alert" title={text.loadFailed} description={getErrorMessage(state.loadError)} isDanger>
          <Button variant="secondary" icon="refresh" onClick={reload}>
            {text.retryButton}
          </Button>
        </ListState>
      </div>
    )
  }

  const hasEntries = state.entries.length > 0
  const hasUnreadable = state.unreadableCount > 0
  const hasNoMatches = hasEntries && visibleEntries.length === 0
  return (
    <section className={styles.list} aria-labelledby={titleId}>
      <header className={styles.head}>
        <h2 id={titleId} className={styles.title}>
          {text.title}
        </h2>
        <p className={styles.count}>{formatEntryCount(state.entries.length)}</p>
      </header>
      {hasUnreadable && (
        <Banner tone="warning" role="alert">
          {text.unreadableEntries(formatEntryCount(state.unreadableCount))}
        </Banner>
      )}
      {!hasEntries && <ListState icon="box" title={text.emptyTitle} description={text.emptyText} isBoxed />}
      {hasNoMatches && <ListState icon="search" title={text.noMatches} description={text.noMatchesText} />}
      {visibleEntries.length > 0 && (
        <ul className={styles.entries}>
          {visibleEntries.map((entry) => (
            <li key={entry.id}>
              <EntryRow entry={entry} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
