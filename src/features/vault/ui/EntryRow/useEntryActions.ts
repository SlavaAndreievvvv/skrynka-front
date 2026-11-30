import { useState } from 'react'
import type { VaultEntry } from '#core/vault/index.ts'
import { useVault } from '../../hooks/useVault.ts'

type EntryDialogName = 'edit' | 'remove'

export const useEntryActions = (entry: VaultEntry) => {
  const { copySecret, clipboardCountdown } = useVault()
  const [hasCopyFailed, setHasCopyFailed] = useState(false)
  const [openedDialog, setOpenedDialog] = useState<EntryDialogName | null>(null)
  const isInClipboard = clipboardCountdown !== null && clipboardCountdown.entryId === entry.id

  // Everything copied from the vault (username included) is wiped after 30 s: one clipboard rule.
  const copyText = async (copiedText: string) => {
    try {
      await copySecret(entry.id, copiedText)
      setHasCopyFailed(false)
    } catch {
      // The browser refused (permission or unfocused page); the card says why.
      setHasCopyFailed(true)
    }
  }

  const openDialog = (dialogName: EntryDialogName) => {
    setOpenedDialog(dialogName)
  }

  const closeDialog = () => {
    setOpenedDialog(null)
  }

  return {
    hasCopyFailed,
    clipboardCountdown: isInClipboard ? clipboardCountdown : null,
    openedDialog,
    copyText,
    openDialog,
    closeDialog,
  }
}
