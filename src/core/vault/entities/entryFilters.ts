import { maskUrlPassword } from './entryLink.ts'
import type { VaultEntry } from './vaultEntry.ts'

export interface EntryFilter {
  /** Free-text search over name, label, website, note and field names — never field values. */
  query: string
  /** Only entries with this label; `null` = every label. */
  label: string | null
}

export const EMPTY_FILTER: EntryFilter = Object.freeze({ query: '', label: null })

const UKRAINIAN = 'uk'

function normalizeForSearch(text: string): string {
  return text.normalize('NFKC').toLocaleLowerCase(UKRAINIAN).trim()
}

/** Field values (and a password inside the url) are secrets: typing one letter at a time would reveal them. */
function getSearchableTexts(entry: VaultEntry): string[] {
  const fieldNames = entry.fields.map((field) => field.name)
  return [entry.name, entry.label, maskUrlPassword(entry.url ?? ''), entry.note ?? '', ...fieldNames]
}

export function filterEntries(entries: readonly VaultEntry[], filter: EntryFilter): VaultEntry[] {
  const searchedText = normalizeForSearch(filter.query)
  return entries.filter((entry) => {
    const hasLabel = filter.label === null || entry.label === filter.label
    const hasText =
      searchedText === '' ||
      getSearchableTexts(entry).some((text) => normalizeForSearch(text).includes(searchedText))
    return hasLabel && hasText
  })
}

export function getUsedLabels(entries: readonly VaultEntry[]): string[] {
  const labels = new Set(entries.map((entry) => entry.label))
  return [...labels].sort((left, right) => left.localeCompare(right, UKRAINIAN))
}

/** A–Я by name (case-insensitive), older first when names are equal. */
export function sortEntriesByName(entries: readonly VaultEntry[]): VaultEntry[] {
  return [...entries].sort(
    (left, right) =>
      left.name.localeCompare(right.name, UKRAINIAN, { sensitivity: 'base' }) ||
      left.createdAt.localeCompare(right.createdAt),
  )
}
