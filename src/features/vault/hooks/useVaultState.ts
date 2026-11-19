import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { CLIPBOARD_CLEAR_MS } from '#core/clipboard/index.ts'
import {
  buildBackupFileName,
  EntryNotFoundError,
  serializeBackup,
  type EntryFilter,
  type VaultEntryData,
} from '#core/vault/index.ts'
import type {
  ClipboardCountdown,
  EntryClipboard,
  VaultContextValue,
  VaultStore,
} from '../entities/vaultTypes.ts'
import { downloadTextFile } from '../utils/downloadTextFile.ts'
import { useSecondsLeft, type CountdownWindow } from './useSecondsLeft.ts'
import {
  INITIAL_VAULT_STATE,
  selectUsedLabels,
  selectVisibleEntries,
  vaultReducer,
} from '../utils/vaultReducer.ts'

const BACKUP_MIME_TYPE = 'application/json'

interface CopiedEntry {
  entryId: string
  /** From the copy until core/clipboard wipes the clipboard. */
  countdown: CountdownWindow
}

interface VaultStateDeps {
  vault: VaultStore
  clipboard: EntryClipboard
}

/**
 * State of the vault screen: loads and decrypts the entries when the screen
 * opens. If the session expires meanwhile, core has already locked it and the
 * route guard leaves the screen — nothing to handle here.
 */
export function useVaultState({ vault, clipboard }: VaultStateDeps): VaultContextValue {
  const [state, dispatch] = useReducer(vaultReducer, INITIAL_VAULT_STATE)
  const [copiedEntry, setCopiedEntry] = useState<CopiedEntry | null>(null)
  const secondsLeft = useSecondsLeft(copiedEntry === null ? null : copiedEntry.countdown)
  const visibleEntries = useMemo(() => selectVisibleEntries(state), [state])
  const usedLabels = useMemo(() => selectUsedLabels(state), [state])

  const loadEntries = useCallback(
    async (isCancelled: () => boolean = () => false) => {
      dispatch({ type: 'loadStarted' })
      try {
        const result = await vault.load()
        if (!isCancelled()) dispatch({ type: 'loadSucceeded', result })
      } catch (error) {
        if (!isCancelled()) dispatch({ type: 'loadFailed', error })
      }
    },
    [vault],
  )

  const reload = useCallback(() => loadEntries(), [loadEntries])

  const changeFilter = useCallback((filter: EntryFilter) => {
    dispatch({ type: 'filterChanged', filter })
  }, [])

  const createEntry = useCallback(
    async (draft: VaultEntryData) => {
      const entry = await vault.create(draft)
      dispatch({ type: 'entryCreated', entry })
    },
    [vault],
  )

  const updateEntry = useCallback(
    async (id: string, draft: VaultEntryData) => {
      try {
        const entry = await vault.update(id, draft)
        dispatch({ type: 'entryUpdated', entry })
      } catch (error) {
        // Deleted in another tab: drop it here too, and still tell the user why the save failed.
        if (error instanceof EntryNotFoundError) dispatch({ type: 'entryRemoved', id })
        throw error
      }
    },
    [vault],
  )

  const removeEntry = useCallback(
    async (id: string) => {
      try {
        await vault.remove(id)
      } catch (error) {
        // Already deleted elsewhere — exactly what the user asked for.
        if (!(error instanceof EntryNotFoundError)) throw error
      }
      dispatch({ type: 'entryRemoved', id })
    },
    [vault],
  )

  /** One clipboard for the whole vault: a new copy moves the countdown to that entry. */
  const copySecret = useCallback(
    async (entryId: string, secret: string) => {
      await clipboard.copy(secret)
      const copiedAt = Date.now()
      setCopiedEntry({ entryId, countdown: { startedAt: copiedAt, deadline: copiedAt + CLIPBOARD_CLEAR_MS } })
    },
    [clipboard],
  )

  const exportBackup = useCallback(async () => {
    const backup = await vault.exportBackup()
    downloadTextFile({
      fileName: buildBackupFileName(new Date(backup.exportedAt)),
      text: serializeBackup(backup),
      mimeType: BACKUP_MIME_TYPE,
    })
  }, [vault])

  useEffect(() => {
    let isCancelled = false
    async function loadOnOpen() {
      await loadEntries(() => isCancelled)
    }
    loadOnOpen()
    return () => {
      isCancelled = true
    }
  }, [loadEntries])

  const isCountingDown = copiedEntry !== null && secondsLeft > 0
  const clipboardCountdown: ClipboardCountdown | null = isCountingDown
    ? { entryId: copiedEntry.entryId, secondsLeft }
    : null

  return {
    state,
    visibleEntries,
    usedLabels,
    reload,
    changeFilter,
    createEntry,
    updateEntry,
    removeEntry,
    copySecret,
    clipboardCountdown,
    exportBackup,
  }
}
