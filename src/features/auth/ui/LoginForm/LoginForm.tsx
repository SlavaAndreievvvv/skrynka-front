import type { FormEvent } from 'react'
import { validateLoginForm } from '#core/session/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { PasswordField } from '#ui/PasswordField/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import { AuthForm } from '../AuthForm/index.ts'
import type { CredentialsFormProps } from '../../entities/authTypes.ts'
import { useAuthSubmit } from '../../hooks/useAuthSubmit.ts'
import { useFieldValidation } from '../../hooks/useFieldValidation.ts'
import { AUTH_FIELD, clearSecretFields, readLoginForm } from '../../utils/formFields.ts'

const text = uk.auth

function validateLoginFormData(formData: FormData) {
  return validateLoginForm(readLoginForm(formData))
}

/** Uncontrolled: the master password is read from FormData and never enters React state. */
export function LoginForm({ session, lastEmailStore, initialEmail }: CredentialsFormProps) {
  const { isSubmitting, errorMessage, submit } = useAuthSubmit()
  const validation = useFieldValidation(validateLoginFormData)
  const emailState = validation.getFieldState(AUTH_FIELD.email)
  const passwordState = validation.getFieldState(AUTH_FIELD.password)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!validation.validateAllFields(form)) return

    const { email, password } = readLoginForm(new FormData(form))
    const isSuccess = await submit(async () => {
      await session.unlock(email, password)
      lastEmailStore.save(email)
    })
    // On success the form unmounts with the page. The password stays in the input until then
    // on purpose: browser password managers only offer to save what a successful form held.
    if (isSuccess) return
    clearSecretFields(form)
    validation.forgetSecretFields()
  }

  return (
    <AuthForm
      title={text.loginTitle}
      onSubmit={handleSubmit}
      onBlur={validation.handleBlur}
      onChange={validation.handleChange}
    >
      <TextField
        label={text.emailLabel}
        name={AUTH_FIELD.email}
        type="email"
        autoComplete="username"
        defaultValue={initialEmail}
        autoFocus={initialEmail === ''}
        error={emailState.error}
        isValid={emailState.isValid}
      />
      <PasswordField
        label={text.masterPasswordLabel}
        name={AUTH_FIELD.password}
        autoComplete="current-password"
        autoFocus={initialEmail !== ''}
        showLabel={text.showPassword}
        hideLabel={text.hidePassword}
        error={passwordState.error}
        isValid={passwordState.isValid}
      />
      <FormError message={errorMessage} />
      <Button type="submit" isBusy={isSubmitting} busyLabel={text.submitting}>
        {text.loginSubmit}
      </Button>
    </AuthForm>
  )
}
