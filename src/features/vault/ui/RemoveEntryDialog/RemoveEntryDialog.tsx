import { useState } from 'react'
import type { VaultEntry } from '#core/vault/index.ts'
import { getErrorMessage, uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Dialog } from '#ui/Dialog/index.ts'
import { DialogBody } from '#ui/DialogBody/index.ts'
import { DialogFooter } from '#ui/DialogFooter/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { useVault } from '../../hooks/useVault.ts'
import styles from './RemoveEntryDialog.module.css'

const text = uk.vault

interface RemoveEntryDialogProps {
  entry: VaultEntry
  isOpen: boolean
  onClose: () => void
}

/** Asks for confirmation, then deletes the entry. */
export function RemoveEntryDialog({ entry, isOpen, onClose }: RemoveEntryDialogProps) {
  const { removeEntry } = useVault()
  const [isRemoving, setIsRemoving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>()

  // Stays open while the request runs, so its outcome is never shown in a dialog opened later.
  function handleClose() {
    if (isRemoving) return
    setErrorMessage(undefined)
    onClose()
  }

  // On success the card (and this dialog) leaves the list, so there is no state to reset.
  async function handleRemove() {
    setIsRemoving(true)
    setErrorMessage(undefined)
    try {
      await removeEntry(entry.id)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      setIsRemoving(false)
    }
  }

  return (
    <Dialog isOpen={isOpen} title={text.removeTitle} closeLabel={uk.app.closeDialog} size="sm" onClose={handleClose}>
      <DialogBody>
        <p className={styles.warning}>{text.removeWarning(entry.name)}</p>
        <FormError message={errorMessage} />
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" disabled={isRemoving} onClick={handleClose}>
          {text.cancelButton}
        </Button>
        <Button variant="danger" icon="trash" isBusy={isRemoving} busyLabel={text.removeBusy} onClick={handleRemove}>
          {text.removeButton}
        </Button>
      </DialogFooter>
    </Dialog>
  )
}
