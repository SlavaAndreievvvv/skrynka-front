import type { ChangeEvent } from 'react'
import { uk } from '#i18n/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import { useVault } from '../../hooks/useVault.ts'
import styles from './EntrySearch.module.css'

const text = uk.vault
const SEARCH_FIELD_NAME = 'entry-search'

/** Search box + label chips. The query stays in memory, never in the URL. */
export function EntrySearch() {
  const { state, usedLabels, changeFilter } = useVault()
  const { filter } = state

  function handleQueryChange(event: ChangeEvent<HTMLInputElement>) {
    changeFilter({ ...filter, query: event.target.value })
  }

  function handleLabelSelect(label: string | null) {
    changeFilter({ ...filter, label })
  }

  const hasLabels = usedLabels.length > 0
  return (
    <div className={styles.search}>
      <TextField
        label={text.searchLabel}
        name={SEARCH_FIELD_NAME}
        type="search"
        autoComplete="off"
        placeholder={text.searchPlaceholder}
        leadIcon="search"
        value={filter.query}
        onChange={handleQueryChange}
      />
      {hasLabels && (
        <div role="group" aria-label={text.labelFilterName} className={styles.labels}>
          <button
            type="button"
            className={styles.chip}
            aria-pressed={filter.label === null}
            onClick={() => handleLabelSelect(null)}
          >
            {text.allLabels}
          </button>
          {usedLabels.map((label) => (
            <button
              key={label}
              type="button"
              className={styles.chip}
              aria-pressed={filter.label === label}
              onClick={() => handleLabelSelect(label)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
