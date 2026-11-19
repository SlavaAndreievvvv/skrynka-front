import { useCallback, useState } from 'react'
import { getErrorMessage } from '#i18n/index.ts'

/** Key derivation takes a noticeable moment, so the UI shows it; `submit` never rejects. */
export const useAuthSubmit = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>()

  const submit = useCallback(async (action: () => Promise<void>): Promise<boolean> => {
    setIsSubmitting(true)
    setErrorMessage(undefined)
    try {
      await action()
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
