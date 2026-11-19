import type { FormEvent } from 'react'
import { validateRegistrationForm } from '#core/session/index.ts'
import type { CredentialsFormProps } from '../../entities/authTypes.ts'
import { useAuthSubmit } from '../../hooks/useAuthSubmit.ts'
import { useFieldValidation } from '../../hooks/useFieldValidation.ts'
import { AUTH_FIELD, clearSecretFields, readRegistrationForm } from '../../utils/formFields.ts'

type RegistrationOptions = Pick<CredentialsFormProps, 'session' | 'lastEmailStore'>

const validateRegistrationFormData = (formData: FormData) =>
  validateRegistrationForm(readRegistrationForm(formData))

/** Passwords are read from FormData on submit and never enter React state. */
export const useRegistration = ({ session, lastEmailStore }: RegistrationOptions) => {
  const { isSubmitting, errorMessage, submit } = useAuthSubmit()
  const validation = useFieldValidation(validateRegistrationFormData)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    if (!validation.validateAllFields(form)) return

    const { email, password } = readRegistrationForm(new FormData(form))
    const isSuccess = await submit(async () => {
      await session.register(email, password)
      lastEmailStore.save(email)
    })
    // Kept on success: password managers offer to save only what a successful form held.
    if (isSuccess) return
    clearSecretFields(form)
    validation.forgetSecretFields()
  }

  return {
    isSubmitting,
    errorMessage,
    fieldStates: {
      email: validation.getFieldState(AUTH_FIELD.email),
      password: validation.getFieldState(AUTH_FIELD.password),
      confirmation: validation.getFieldState(AUTH_FIELD.passwordConfirmation),
      warning: validation.getFieldState(AUTH_FIELD.recoveryWarning),
    },
    handleBlur: validation.handleBlur,
    handleChange: validation.handleChange,
    handleSubmit,
  }
}
