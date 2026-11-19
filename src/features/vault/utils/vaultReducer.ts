import {
  EMPTY_FILTER,
  filterEntries,
  getUsedLabels,
  sortEntriesByName,
  type EntryFilter,
  type VaultEntry,
} from '#core/vault/index.ts'
import type { VaultAction, VaultState } from '../entities/vaultTypes.ts'

export const INITIAL_VAULT_STATE: VaultState = {
  loadStatus: 'loading',
  entries: [],
  unreadableCount: 0,
  loadError: null,
  filter: EMPTY_FILTER,
}

/** Drops a label filter whose label no longer exists, so the list never gets stuck empty. */
function keepUsedLabel(filter: EntryFilter, entries: readonly VaultEntry[]): EntryFilter {
  const isLabelGone = filter.label !== null && !entries.some((entry) => entry.label === filter.label)
  return isLabelGone ? { ...filter, label: null } : filter
}

function replaceEntries(state: VaultState, entries: VaultEntry[]): VaultState {
  return { ...state, entries, filter: keepUsedLabel(state.filter, entries) }
}

export function vaultReducer(state: VaultState, action: VaultAction): VaultState {
  switch (action.type) {
    case 'entryCreated':
      return replaceEntries(state, [...state.entries, action.entry])
    case 'entryUpdated':
      return replaceEntries(
        state,
        state.entries.map((entry) => (entry.id === action.entry.id ? action.entry : entry)),
      )
    case 'entryRemoved':
      return replaceEntries(
        state,
        state.entries.filter((entry) => entry.id !== action.id),
      )
    case 'loadStarted':
      return { ...state, loadStatus: 'loading', loadError: null }
    case 'loadSucceeded':
      return {
        ...state,
        loadStatus: 'ready',
        entries: action.result.entries,
        unreadableCount: action.result.unreadableCount,
        filter: keepUsedLabel(state.filter, action.result.entries),
      }
    case 'loadFailed':
      return { ...state, loadStatus: 'failed', loadError: action.error }
    case 'filterChanged':
      return { ...state, filter: action.filter }
  }
}

/** Entries the list shows: filtered by search and label, sorted by name. */
export function selectVisibleEntries(state: VaultState): VaultEntry[] {
  return sortEntriesByName(filterEntries(state.entries, state.filter))
}

/** Labels for the filter chips: only the ones that are actually used. */
export function selectUsedLabels(state: VaultState): string[] {
  return getUsedLabels(state.entries)
}
