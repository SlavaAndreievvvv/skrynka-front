import type { ChangeEvent } from 'react'
import { getMessages } from '#i18n/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import { useVault } from '../../hooks/useVault.ts'
import styles from './EntrySearch.module.css'

const SEARCH_FIELD_NAME = 'entry-search'

/** The query stays in memory, never in the URL. */
export const EntrySearch = () => {
  const { state, changeFilter } = useVault()
  const { filter } = state
  const text = getMessages().vault

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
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
