import { useState, type FormEvent } from 'react'
import { MIN_MASTER_PASSWORD_LENGTH, validatePasswordChangeForm } from '#core/session/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { PasswordField } from '#ui/PasswordField/index.ts'
import { AuthForm } from '../AuthForm/index.ts'
import type { PasswordChangeSession } from '../../entities/authTypes.ts'
import { useAuthSubmit } from '../../hooks/useAuthSubmit.ts'
import { useFieldValidation } from '../../hooks/useFieldValidation.ts'
import { AUTH_FIELD, clearSecretFields, readPasswordChangeForm } from '../../utils/formFields.ts'
import styles from './ChangePasswordForm.module.css'

const text = uk.profile
const authText = uk.auth

function validatePasswordChangeFormData(formData: FormData) {
  return validatePasswordChangeForm(readPasswordChangeForm(formData))
}

interface ChangePasswordFormProps {
  session: PasswordChangeSession
  /** For the hidden username input: password managers then update the right saved login. */
  email: string
}

/**
 * Uncontrolled like the other credential forms: passwords are read from
 * FormData and never enter React state. On success the form is replaced by a
 * notice — its disappearance is what lets the browser offer to update the
 * saved password.
 */
export function ChangePasswordForm({ session, email }: ChangePasswordFormProps) {
  const [isChanged, setIsChanged] = useState(false)
  const { isSubmitting, errorMessage, submit } = useAuthSubmit()
  const validation = useFieldValidation(validatePasswordChangeFormData)
  const currentPasswordState = validation.getFieldState(AUTH_FIELD.currentPassword)
  const newPasswordState = validation.getFieldState(AUTH_FIELD.newPassword)
  const confirmationState = validation.getFieldState(AUTH_FIELD.newPasswordConfirmation)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (!validation.validateAllFields(form)) return

    const { currentPassword, newPassword } = readPasswordChangeForm(new FormData(form))
    const isSuccess = await submit(() => session.changeMasterPassword(currentPassword, newPassword))
    if (isSuccess) {
      setIsChanged(true)
      return
    }
    clearSecretFields(form)
    validation.forgetSecretFields()
  }

  if (isChanged) {
    return (
      <div role="status" className={styles.success}>
        <p className={styles.successTitle}>{text.passwordChanged}</p>
        <p>{text.passwordChangedBackupNote}</p>
      </div>
    )
  }
  return (
    <AuthForm onSubmit={handleSubmit} onBlur={validation.handleBlur} onChange={validation.handleChange}>
      <p className={styles.note}>{text.changePasswordNote}</p>
      <input
        className={styles.username}
        type="email"
        name="username"
        autoComplete="username"
        value={email}
        readOnly
        hidden
      />
      <PasswordField
        label={text.currentPasswordLabel}
        name={AUTH_FIELD.currentPassword}
        autoComplete="current-password"
        showLabel={authText.showPassword}
        hideLabel={authText.hidePassword}
        error={currentPasswordState.error}
        isValid={currentPasswordState.isValid}
      />
      <PasswordField
        label={text.newPasswordLabel}
        name={AUTH_FIELD.newPassword}
        autoComplete="new-password"
        hint={authText.masterPasswordHint(MIN_MASTER_PASSWORD_LENGTH)}
        showLabel={authText.showPassword}
        hideLabel={authText.hidePassword}
        error={newPasswordState.error}
        isValid={newPasswordState.isValid}
      />
      <PasswordField
        label={text.newPasswordConfirmationLabel}
        name={AUTH_FIELD.newPasswordConfirmation}
        autoComplete="new-password"
        showLabel={authText.showPassword}
        hideLabel={authText.hidePassword}
        error={confirmationState.error}
        isValid={confirmationState.isValid}
      />
      <FormError message={errorMessage} />
      <Button type="submit" isBusy={isSubmitting} busyLabel={text.changePasswordBusy}>
        {text.changePasswordSubmit}
      </Button>
    </AuthForm>
  )
}
