import type { ChangeEvent } from 'react'
import { uk } from '#i18n/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import { useVault } from '../../hooks/useVault.ts'
import styles from './EntrySearch.module.css'

const text = uk.vault
const SEARCH_FIELD_NAME = 'entry-search'

/** Search box. The query stays in memory, never in the URL. */
export function EntrySearch() {
  const { state, changeFilter } = useVault()
  const { filter } = state

  function handleQueryChange(event: ChangeEvent<HTMLInputElement>) {
    changeFilter({ ...filter, query: event.target.value })
  }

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
    </div>
  )
}
