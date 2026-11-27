import { useState, type FormEvent } from 'react'
import { validatePasswordChangeForm } from '#core/session/index.ts'
import { withLocaleLocked } from '#i18n/index.ts'
import type { PasswordChangeSession } from '../../entities/authTypes.ts'
import { useAuthSubmit } from '../../hooks/useAuthSubmit.ts'
import { useFieldValidation } from '../../hooks/useFieldValidation.ts'
import { AUTH_FIELD, clearSecretFields, readPasswordChangeForm } from '../../utils/formFields.ts'

const validatePasswordChangeFormData = (formData: FormData) =>
  validatePasswordChangeForm(readPasswordChangeForm(formData))

/** Passwords are read from FormData on submit and never enter React state. */
export const usePasswordChange = (session: PasswordChangeSession) => {
  const [isChanged, setIsChanged] = useState(false)
  const { isSubmitting, errorMessage, submit } = useAuthSubmit()
  const validation = useFieldValidation(validatePasswordChangeFormData)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    if (!validation.validateAllFields(form)) return

    const { currentPassword, newPassword } = readPasswordChangeForm(new FormData(form))
    // A language switch would remount the form and hide the result of the change.
    const isSuccess = await withLocaleLocked(() =>
      submit(() => session.changeMasterPassword(currentPassword, newPassword)),
    )
    if (isSuccess) {
      setIsChanged(true)
      return
    }
    clearSecretFields(form)
    validation.forgetSecretFields()
  }

  return {
    isChanged,
    isSubmitting,
    errorMessage,
    fieldStates: {
      currentPassword: validation.getFieldState(AUTH_FIELD.currentPassword),
      newPassword: validation.getFieldState(AUTH_FIELD.newPassword),
      confirmation: validation.getFieldState(AUTH_FIELD.newPasswordConfirmation),
    },
    handleBlur: validation.handleBlur,
    handleChange: validation.handleChange,
    handleSubmit,
  }
}
