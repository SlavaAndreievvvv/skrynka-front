import { MIN_MASTER_PASSWORD_LENGTH } from '#core/session/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Banner } from '#ui/Banner/index.ts'
import { Button } from '#ui/Button/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { PasswordField } from '#ui/PasswordField/index.ts'
import { AuthForm } from '../AuthForm/index.ts'
import type { PasswordChangeSession } from '../../entities/authTypes.ts'
import { AUTH_FIELD } from '../../utils/formFields.ts'
import { usePasswordChange } from './usePasswordChange.ts'
import styles from './ChangePasswordForm.module.css'

interface ChangePasswordFormProps {
  session: PasswordChangeSession
  /** For the hidden username input: password managers then update the right saved login. */
  email: string
}

/** Replaced by a notice on success: that is what lets the browser offer to update the saved password. */
export const ChangePasswordForm = ({ session, email }: ChangePasswordFormProps) => {
  const passwordChange = usePasswordChange(session)
  const { fieldStates } = passwordChange
  const messages = getMessages()
  const text = messages.profile
  const authText = messages.auth

  if (passwordChange.isChanged) {
    return (
      <Banner tone="success" title={text.passwordChanged} role="status">
        {text.passwordChangedBackupNote}
      </Banner>
    )
  }
  return (
    <AuthForm
      onSubmit={passwordChange.handleSubmit}
      onBlur={passwordChange.handleBlur}
      onChange={passwordChange.handleChange}
    >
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
        error={fieldStates.currentPassword.error}
        isValid={fieldStates.currentPassword.isValid}
      />
      <PasswordField
        label={text.newPasswordLabel}
        name={AUTH_FIELD.newPassword}
        autoComplete="new-password"
        hint={authText.masterPasswordHint(MIN_MASTER_PASSWORD_LENGTH)}
        showLabel={authText.showPassword}
        hideLabel={authText.hidePassword}
        error={fieldStates.newPassword.error}
        isValid={fieldStates.newPassword.isValid}
      />
      <PasswordField
        label={text.newPasswordConfirmationLabel}
        name={AUTH_FIELD.newPasswordConfirmation}
        autoComplete="new-password"
        showLabel={authText.showPassword}
        hideLabel={authText.hidePassword}
        error={fieldStates.confirmation.error}
        isValid={fieldStates.confirmation.isValid}
      />
      <FormError message={passwordChange.errorMessage} />
      <Button type="submit" isBusy={passwordChange.isSubmitting} busyLabel={text.changePasswordBusy}>
        {text.changePasswordSubmit}
      </Button>
    </AuthForm>
  )
}
