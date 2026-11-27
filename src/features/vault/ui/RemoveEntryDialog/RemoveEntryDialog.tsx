import type { VaultEntry } from '#core/vault/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Dialog } from '#ui/Dialog/index.ts'
import { DialogBody } from '#ui/DialogBody/index.ts'
import { DialogFooter } from '#ui/DialogFooter/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { useEntryRemoval } from './useEntryRemoval.ts'
import styles from './RemoveEntryDialog.module.css'

interface RemoveEntryDialogProps {
  entry: VaultEntry
  isOpen: boolean
  onClose: () => void
}

export const RemoveEntryDialog = ({ entry, isOpen, onClose }: RemoveEntryDialogProps) => {
  const removal = useEntryRemoval(entry.id, onClose)
  const messages = getMessages()
  const text = messages.vault

  return (
    <Dialog isOpen={isOpen} title={text.removeTitle} closeLabel={messages.app.closeDialog} size="sm" onClose={removal.close}>
      <DialogBody>
        <p className={styles.warning}>{text.removeWarning(entry.name)}</p>
        <FormError message={removal.errorMessage} />
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" disabled={removal.isRemoving} onClick={removal.close}>
          {text.cancelButton}
        </Button>
        <Button
          variant="danger"
          icon="trash"
          isBusy={removal.isRemoving}
          busyLabel={text.removeBusy}
          onClick={removal.remove}
        >
          {text.removeButton}
        </Button>
      </DialogFooter>
    </Dialog>
  )
}
