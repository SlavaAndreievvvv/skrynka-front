import { useState } from 'react'
import type { VaultEntry } from '#core/vault/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { Dialog } from '#ui/Dialog/index.ts'
import { EntryForm } from '../EntryForm/index.ts'
import styles from './EditEntryButton.module.css'

const text = uk.vault

interface EditEntryButtonProps {
  entry: VaultEntry
  variant?: 'button' | 'popover'
  onClose?: () => void
}

/** Opens the entry form, filled with this entry, in a dialog. */
export function EditEntryButton({ entry, variant = 'button', onClose }: EditEntryButtonProps) {
  const [isFormOpen, setIsFormOpen] = useState(false)

  function openForm() {
    setIsFormOpen(true)
  }

  function closeForm() {
    setIsFormOpen(false)
    onClose?.()
  }

  if (variant === 'popover') {
    return (
      <>
        <button type="button" className={styles.popoverItem} onClick={openForm}>
          <Icon name="edit" />
          {text.editButton}
        </button>
        <Dialog isOpen={isFormOpen} title={text.editTitle} closeLabel={uk.app.closeDialog} onClose={closeForm}>
          <EntryForm entry={entry} onDone={closeForm} />
        </Dialog>
      </>
    )
  }

  return (
    <>
      <Button variant="secondary" size="sm" onClick={openForm}>
        {text.editButton}
      </Button>
      <Dialog isOpen={isFormOpen} title={text.editTitle} closeLabel={uk.app.closeDialog} onClose={closeForm}>
        <EntryForm entry={entry} onDone={closeForm} />
      </Dialog>
    </>
  )
}
