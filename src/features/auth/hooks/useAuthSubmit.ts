import { useCallback, useState } from 'react'
import { getErrorMessage } from '../../../i18n/index.ts'

/**
 * Busy flag + user-facing error for an async auth action. Key derivation
 * (600k PBKDF2 iterations) takes a noticeable moment, so the UI must show it.
 */
export function useAuthSubmit() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string>()

  const submit = useCallback(async (action: () => Promise<void>) => {
    setIsSubmitting(true)
    setErrorMessage(undefined)
    try {
      await action()
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    }
    setIsSubmitting(false)
  }, [])

  return { isSubmitting, errorMessage, submit }
}
