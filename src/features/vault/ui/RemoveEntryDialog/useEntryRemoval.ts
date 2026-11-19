import { useState } from 'react'
import { getErrorMessage } from '#i18n/index.ts'
import { useVault } from '../../hooks/useVault.ts'

export const useEntryRemoval = (entryId: string, onClose: () => void) => {
  const { removeEntry } = useVault()
  const [isRemoving, setIsRemoving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>()

  // Stays open while the request runs, so its outcome never shows up in a dialog opened later.
  const close = () => {
    if (isRemoving) return
    setErrorMessage(undefined)
    onClose()
  }

  const remove = async () => {
    setIsRemoving(true)
    setErrorMessage(undefined)
    try {
      await removeEntry(entryId)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      setIsRemoving(false)
    }
  }

  return { isRemoving, errorMessage, close, remove }
}
