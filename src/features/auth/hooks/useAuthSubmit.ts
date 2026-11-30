import { useCallback, useState } from 'react'
import { getErrorMessage, withLocaleLocked } from '#i18n/index.ts'

/**
 * Key derivation takes a noticeable moment, so the UI shows it; `submit` never rejects.
 * The language stays fixed meanwhile: a switch would remount the form and lose the result.
 */
export const useAuthSubmit = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>()

  const submit = useCallback(async (action: () => Promise<void>): Promise<boolean> => {
    setIsSubmitting(true)
    setErrorMessage(undefined)
    try {
      await withLocaleLocked(action)
      setIsSubmitting(false)
      return true
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
      setIsSubmitting(false)
      return false
    }
  }, [])

  return { isSubmitting, errorMessage, submit }
}
