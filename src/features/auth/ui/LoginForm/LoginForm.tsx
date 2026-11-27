import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { FormError } from '#ui/FormError/index.ts'
import { PasswordField } from '#ui/PasswordField/index.ts'
import { TextField } from '#ui/TextField/index.ts'
import { AuthForm } from '../AuthForm/index.ts'
import type { CredentialsFormProps } from '../../entities/authTypes.ts'
import { AUTH_FIELD } from '../../utils/formFields.ts'
import { useLogin } from './useLogin.ts'

export const LoginForm = ({ session, lastEmailStore, initialEmail }: CredentialsFormProps) => {
  const form = useLogin({ session, lastEmailStore })
  const text = getMessages().auth

  return (
    <AuthForm
      title={text.loginTitle}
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
        autoFocus={initialEmail === ''}
        error={form.fieldStates.email.error}
        isValid={form.fieldStates.email.isValid}
      />
      <PasswordField
        label={text.masterPasswordLabel}
        name={AUTH_FIELD.password}
        autoComplete="current-password"
        autoFocus={initialEmail !== ''}
        showLabel={text.showPassword}
        hideLabel={text.hidePassword}
        error={form.fieldStates.password.error}
        isValid={form.fieldStates.password.isValid}
      />
      <FormError message={form.errorMessage} />
      <Button type="submit" isBusy={form.isSubmitting} busyLabel={text.submitting}>
        {text.loginSubmit}
      </Button>
    </AuthForm>
  )
}
