import { useState } from 'react'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Dialog } from '#ui/Dialog/index.ts'
import { EntryForm } from '../EntryForm/index.ts'

const text = uk.vault

export const AddEntryButton = () => {
  const [isFormOpen, setIsFormOpen] = useState(false)

  const openForm = () => {
    setIsFormOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
  }

  return (
    <>
      <Button icon="plus" onClick={openForm}>
        {text.addEntryButton}
      </Button>
      <Dialog isOpen={isFormOpen} title={text.createTitle} closeLabel={uk.app.closeDialog} onClose={closeForm}>
        <EntryForm entry={null} onDone={closeForm} />
      </Dialog>
    </>
  )
}
