import { useState } from 'react'
import type { VaultEntry } from '#core/vault/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Dialog } from '#ui/Dialog/index.ts'
import { EntryForm } from '../EntryForm/index.ts'

const text = uk.vault

interface EditEntryButtonProps {
  entry: VaultEntry
}

/** Opens the entry form, filled with this entry, in a dialog. */
export function EditEntryButton({ entry }: EditEntryButtonProps) {
  const [isFormOpen, setIsFormOpen] = useState(false)

  function openForm() {
    setIsFormOpen(true)
  }

  function closeForm() {
    setIsFormOpen(false)
  }

  return (
    <>
      <Button variant="secondary" onClick={openForm}>
        {text.editButton}
      </Button>
      <Dialog isOpen={isFormOpen} title={text.editTitle} closeLabel={uk.app.closeDialog} onClose={closeForm}>
        <EntryForm entry={entry} onDone={closeForm} />
      </Dialog>
    </>
  )
}
