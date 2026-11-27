import { useState } from 'react'
import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Dialog } from '#ui/Dialog/index.ts'
import { EntryForm } from '../EntryForm/index.ts'

export const AddEntryButton = () => {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const messages = getMessages()
  const text = messages.vault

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
      <Dialog isOpen={isFormOpen} title={text.createTitle} closeLabel={messages.app.closeDialog} onClose={closeForm}>
        <EntryForm entry={null} onDone={closeForm} />
      </Dialog>
    </>
  )
}
