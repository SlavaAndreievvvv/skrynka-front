import { MIN_MASTER_PASSWORD_LENGTH } from '#core/session/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Banner } from '#ui/Banner/index.ts'
import { Button } from '#ui/Button/index.ts'
import { Checkbox } from '#ui/Checkbox/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { PasswordField } from '#ui/PasswordField/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import { AuthForm } from '../AuthForm/index.ts'
import type { CredentialsFormProps } from '../../entities/authTypes.ts'
import { AUTH_FIELD } from '../../utils/formFields.ts'
import { useRegistration } from './useRegistration.ts'

export const RegisterForm = ({ session, lastEmailStore, initialEmail }: CredentialsFormProps) => {
  const form = useRegistration({ session, lastEmailStore })
  const text = getMessages().auth

  return (
    <AuthForm
      title={text.registerTitle}
      onSubmit={form.handleSubmit}
      onBlur={form.handleBlur}
      onChange={form.handleChange}
    >
      <TextField
        label={text.emailLabel}
        name={AUTH_FIELD.email}
        type="email"
        autoComplete="username"
        defaultValue={initialEmail}
        autoFocus
        error={form.fieldStates.email.error}
        isValid={form.fieldStates.email.isValid}
      />
      <PasswordField
        label={text.masterPasswordLabel}
        name={AUTH_FIELD.password}
        autoComplete="new-password"
        hint={text.masterPasswordHint(MIN_MASTER_PASSWORD_LENGTH)}
        showLabel={text.showPassword}
        hideLabel={text.hidePassword}
        error={form.fieldStates.password.error}
        isValid={form.fieldStates.password.isValid}
      />
      <PasswordField
        label={text.masterPasswordConfirmationLabel}
        name={AUTH_FIELD.passwordConfirmation}
        autoComplete="new-password"
        showLabel={text.showPassword}
        hideLabel={text.hidePassword}
        error={form.fieldStates.confirmation.error}
        isValid={form.fieldStates.confirmation.isValid}
      />
      <Banner tone="warning" title={text.recoveryWarningTitle}>
        {text.recoveryWarningText}
      </Banner>
      <Checkbox label={text.recoveryWarningAccept} name={AUTH_FIELD.recoveryWarning} error={form.fieldStates.warning.error} />
      <FormError message={form.errorMessage} />
      <Button type="submit" isBusy={form.isSubmitting} busyLabel={text.submitting}>
        {text.registerSubmit}
      </Button>
    </AuthForm>
  )
}
