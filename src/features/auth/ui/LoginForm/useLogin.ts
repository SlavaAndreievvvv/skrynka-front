import type { FormEvent } from 'react'
import { validateLoginForm } from '#core/session/index.ts'
import type { CredentialsFormProps } from '../../entities/authTypes.ts'
import { useAuthSubmit } from '../../hooks/useAuthSubmit.ts'
import { useFieldValidation } from '../../hooks/useFieldValidation.ts'
import { AUTH_FIELD, clearSecretFields, readLoginForm } from '../../utils/formFields.ts'

type LoginOptions = Pick<CredentialsFormProps, 'session' | 'lastEmailStore'>

const validateLoginFormData = (formData: FormData) => validateLoginForm(readLoginForm(formData))

/** The password is read from FormData on submit and never enters React state. */
export const useLogin = ({ session, lastEmailStore }: LoginOptions) => {
  const { isSubmitting, errorMessage, submit } = useAuthSubmit()
  const validation = useFieldValidation(validateLoginFormData)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    if (!validation.validateAllFields(form)) return

    const { email, password } = readLoginForm(new FormData(form))
    const isSuccess = await submit(async () => {
      await session.unlock(email, password)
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
    },
    handleBlur: validation.handleBlur,
    handleChange: validation.handleChange,
    handleSubmit,
  }
}
