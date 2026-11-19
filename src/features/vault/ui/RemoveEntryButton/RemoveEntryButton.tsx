import { useState } from 'react'
import type { VaultEntry } from '#core/vault/index.ts'
import { getErrorMessage, uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { Dialog } from '#ui/Dialog/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { useVault } from '../../hooks/useVault.ts'
import styles from './RemoveEntryButton.module.css'

const text = uk.vault

interface RemoveEntryButtonProps {
  entry: VaultEntry
  variant?: 'button' | 'popover'
  onClose?: () => void
}

/** Asks for confirmation in a dialog, then deletes the entry. */
export function RemoveEntryButton({ entry, variant = 'button', onClose }: RemoveEntryButtonProps) {
  const { removeEntry } = useVault()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>()

  function openConfirm() {
    setErrorMessage(undefined)
    setIsConfirmOpen(true)
  }

  function closeConfirm() {
    setIsConfirmOpen(false)
  }

  // On success the row (and this dialog) leaves the list, so there is no state to reset.
  async function handleRemove() {
    setIsRemoving(true)
    setErrorMessage(undefined)
    try {
      await removeEntry(entry.id)
      onClose?.()
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      setIsRemoving(false)
    }
  }

  const triggerButton = variant === 'popover' ? (
    <button type="button" className={styles.popoverItem} onClick={openConfirm}>
      <Icon name="trash" />
      {text.removeButton}
    </button>
  ) : (
    <Button variant="danger" size="sm" onClick={openConfirm}>
      {text.removeButton}
    </Button>
  )

  return (
    <>
      {triggerButton}
      <Dialog
        isOpen={isConfirmOpen}
        title={text.removeTitle}
        closeLabel={uk.app.closeDialog}
        size="sm"
        onClose={closeConfirm}
      >
        <p className={styles.warning}>{text.removeWarning(entry.name)}</p>
        <FormError message={errorMessage} />
        <div className={styles.actions}>
          <Button variant="secondary" onClick={closeConfirm}>
            {text.cancelButton}
          </Button>
          <Button variant="danger" isBusy={isRemoving} busyLabel={text.removeBusy} onClick={handleRemove}>
            {text.removeButton}
          </Button>
        </div>
      </Dialog>
    </>
  )
}
