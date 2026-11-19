import type { FormEvent } from 'react'
import { MIN_MASTER_PASSWORD_LENGTH, validateRegistrationForm } from '#core/session/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Checkbox } from '#ui/Checkbox/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { PasswordField } from '#ui/PasswordField/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import { AuthForm } from '../AuthForm/index.ts'
import type { CredentialsFormProps } from '../../entities/authTypes.ts'
import { useAuthSubmit } from '../../hooks/useAuthSubmit.ts'
import { useFieldValidation } from '../../hooks/useFieldValidation.ts'
import { AUTH_FIELD, clearSecretFields, readRegistrationForm } from '../../utils/formFields.ts'
import styles from './RegisterForm.module.css'

const text = uk.auth

function validateRegistrationFormData(formData: FormData) {
  return validateRegistrationForm(readRegistrationForm(formData))
}

/** Uncontrolled: master passwords are read from FormData and never enter React state. */
export function RegisterForm({ session, lastEmailStore, initialEmail }: CredentialsFormProps) {
  const { isSubmitting, errorMessage, submit } = useAuthSubmit()
  const validation = useFieldValidation(validateRegistrationFormData)
  const emailState = validation.getFieldState(AUTH_FIELD.email)
  const passwordState = validation.getFieldState(AUTH_FIELD.password)
  const confirmationState = validation.getFieldState(AUTH_FIELD.passwordConfirmation)
  const warningState = validation.getFieldState(AUTH_FIELD.recoveryWarning)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!validation.validateAllFields(form)) return

    const { email, password } = readRegistrationForm(new FormData(form))
    const isSuccess = await submit(async () => {
      await session.register(email, password)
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
      title={text.registerTitle}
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
        autoFocus
        error={emailState.error}
        isValid={emailState.isValid}
      />
      <PasswordField
        label={text.masterPasswordLabel}
        name={AUTH_FIELD.password}
        autoComplete="new-password"
        hint={text.masterPasswordHint(MIN_MASTER_PASSWORD_LENGTH)}
        showLabel={text.showPassword}
        hideLabel={text.hidePassword}
        error={passwordState.error}
        isValid={passwordState.isValid}
      />
      <PasswordField
        label={text.masterPasswordConfirmationLabel}
        name={AUTH_FIELD.passwordConfirmation}
        autoComplete="new-password"
        showLabel={text.showPassword}
        hideLabel={text.hidePassword}
        error={confirmationState.error}
        isValid={confirmationState.isValid}
      />
      <p className={styles.warning}>
        <strong className={styles.warningTitle}>{text.recoveryWarningTitle}</strong>
        {text.recoveryWarningText}
      </p>
      <Checkbox label={text.recoveryWarningAccept} name={AUTH_FIELD.recoveryWarning} error={warningState.error} />
      <FormError message={errorMessage} />
      <Button type="submit" isBusy={isSubmitting} busyLabel={text.submitting}>
        {text.registerSubmit}
      </Button>
    </AuthForm>
  )
}
