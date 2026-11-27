import { useState } from 'react'
import type { VaultEntry } from '#core/vault/index.ts'
import { useVault } from '../../hooks/useVault.ts'

type EntryDialogName = 'edit' | 'remove'

export const useEntryActions = (entry: VaultEntry) => {
  const { copySecret, clipboardCountdown } = useVault()
  const [isRevealed, setIsRevealed] = useState(false)
  const [hasCopyFailed, setHasCopyFailed] = useState(false)
  const [openedDialog, setOpenedDialog] = useState<EntryDialogName | null>(null)
  const isInClipboard = clipboardCountdown !== null && clipboardCountdown.entryId === entry.id

  const toggleReveal = () => {
    setIsRevealed((wasRevealed) => !wasRevealed)
  }

  const copyToClipboard = async (copiedText: string) => {
    try {
      await copySecret(entry.id, copiedText)
      setHasCopyFailed(false)
    } catch {
      // The browser refused (permission or unfocused page); the card says why.
      setHasCopyFailed(true)
    }
  }

  const copyValue = () => copyToClipboard(entry.value)

  // A username is wiped after 30 s too: one clipboard rule for everything copied from the vault.
  const copyUsername = () => copyToClipboard(entry.username ?? '')

  const openDialog = (dialogName: EntryDialogName) => {
    setOpenedDialog(dialogName)
  }

  const closeDialog = () => {
    setOpenedDialog(null)
  }

  return {
    isRevealed,
    isMultiline: isRevealed && entry.value.includes('\n'),
    hasCopyFailed,
    clipboardCountdown: isInClipboard ? clipboardCountdown : null,
    openedDialog,
    toggleReveal,
    copyValue,
    copyUsername,
    openDialog,
    closeDialog,
  }
}
