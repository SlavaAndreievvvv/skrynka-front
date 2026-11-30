import { maskUrlPassword } from './entryLink.ts'
import type { VaultEntry } from './vaultEntry.ts'

export interface EntryFilter {
  /** Free-text search over name, label, username, website, note and custom fields (names; values only when not secret). */
  query: string
  /** Only entries with this label; `null` = every label. */
  label: string | null
}

export const EMPTY_FILTER: EntryFilter = Object.freeze({ query: '', label: null })

const UKRAINIAN = 'uk'

function normalizeForSearch(text: string): string {
  return text.normalize('NFKC').toLocaleLowerCase(UKRAINIAN).trim()
}

/** Secrets are NOT searchable (`value`, a password inside the url): typing one letter at a time reveals them. */
function getSearchableTexts(entry: VaultEntry): string[] {
  const fieldTexts = (entry.fields ?? []).flatMap((field) => (field.isSecret ? [field.name] : [field.name, field.value]))
  return [entry.name, entry.label, entry.username ?? '', maskUrlPassword(entry.url ?? ''), entry.note ?? '', ...fieldTexts]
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
