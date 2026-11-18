import { useState, type FormEvent } from 'react'
import {
  hasFormProblems,
  validateLoginForm,
  type CredentialsFormProblems,
} from '../../../core/session/index.ts'
import { getFormProblemMessage, uk } from '../../../i18n/index.ts'
import { Button } from '../../../ui/Button/index.ts'
import { FormError } from '../../../ui/FormError/index.ts'
import { PasswordField } from '../../../ui/PasswordField/index.ts'
import { TextField } from '../../../ui/TextField/index.ts'
import styles from '../styles/auth-form.module.css'
import type { AuthFormProps } from '../auth-types.ts'
import { AUTH_FIELD, clearSecretFields, readFormText } from '../utils/form-fields.ts'
import { useAuthSubmit } from '../hooks/use-auth-submit.ts'

const text = uk.auth

/** Uncontrolled: the master password is read from FormData and never enters React state. */
export function LoginForm({ session, lastEmailStore, initialEmail }: AuthFormProps) {
  const [problems, setProblems] = useState<CredentialsFormProblems>({})
  const { isSubmitting, errorMessage, submit } = useAuthSubmit()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const email = readFormText(formData, AUTH_FIELD.email)
    const password = readFormText(formData, AUTH_FIELD.password)

    const formProblems = validateLoginForm({ email, password })
    setProblems(formProblems)
    if (hasFormProblems(formProblems)) return

    clearSecretFields(form)
    await submit(async () => {
      await session.unlock(email, password)
      lastEmailStore.save(email)
    })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <h2 className={styles.title}>{text.loginTitle}</h2>
      <TextField
        label={text.emailLabel}
        name={AUTH_FIELD.email}
        type="email"
        autoComplete="username"
        defaultValue={initialEmail}
        autoFocus={initialEmail === ''}
        error={getFormProblemMessage(problems.email)}
      />
      <PasswordField
        label={text.masterPasswordLabel}
        name={AUTH_FIELD.password}
        autoComplete="current-password"
        autoFocus={initialEmail !== ''}
        showLabel={text.showPassword}
        hideLabel={text.hidePassword}
        error={getFormProblemMessage(problems.password)}
      />
      <FormError message={errorMessage} />
      <Button type="submit" isBusy={isSubmitting} busyLabel={text.submitting}>
        {text.loginSubmit}
      </Button>
    </form>
  )
}
