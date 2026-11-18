import { useState, type FormEvent } from 'react'
import {
  hasFormProblems,
  MIN_MASTER_PASSWORD_LENGTH,
  validateRegistrationForm,
  type CredentialsFormProblems,
} from '../../../core/session/index.ts'
import { getFormProblemMessage, uk } from '../../../i18n/index.ts'
import { Button } from '../../../ui/Button/index.ts'
import { Checkbox } from '../../../ui/Checkbox/index.ts'
import { FormError } from '../../../ui/FormError/index.ts'
import { PasswordField } from '../../../ui/PasswordField/index.ts'
import { TextField } from '../../../ui/TextField/index.ts'
import styles from '../styles/auth-form.module.css'
import type { AuthFormProps } from '../auth-types.ts'
import { AUTH_FIELD, clearSecretFields, readFormFlag, readFormText } from '../utils/form-fields.ts'
import { useAuthSubmit } from '../hooks/use-auth-submit.ts'

const text = uk.auth

/** Uncontrolled: master passwords are read from FormData and never enter React state. */
export function RegisterForm({ session, lastEmailStore, initialEmail }: AuthFormProps) {
  const [problems, setProblems] = useState<CredentialsFormProblems>({})
  const { isSubmitting, errorMessage, submit } = useAuthSubmit()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const email = readFormText(formData, AUTH_FIELD.email)
    const password = readFormText(formData, AUTH_FIELD.password)

    const formProblems = validateRegistrationForm({
      email,
      password,
      passwordConfirmation: readFormText(formData, AUTH_FIELD.passwordConfirmation),
      isRecoveryWarningAccepted: readFormFlag(formData, AUTH_FIELD.recoveryWarning),
    })
    setProblems(formProblems)
    if (hasFormProblems(formProblems)) return

    clearSecretFields(form)
    await submit(async () => {
      await session.register(email, password)
      lastEmailStore.save(email)
    })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <h2 className={styles.title}>{text.registerTitle}</h2>
      <TextField
        label={text.emailLabel}
        name={AUTH_FIELD.email}
        type="email"
        autoComplete="username"
        defaultValue={initialEmail}
        autoFocus
        error={getFormProblemMessage(problems.email)}
      />
      <PasswordField
        label={text.masterPasswordLabel}
        name={AUTH_FIELD.password}
        autoComplete="new-password"
        hint={text.masterPasswordHint(MIN_MASTER_PASSWORD_LENGTH)}
        showLabel={text.showPassword}
        hideLabel={text.hidePassword}
        error={getFormProblemMessage(problems.password)}
      />
      <PasswordField
        label={text.masterPasswordConfirmationLabel}
        name={AUTH_FIELD.passwordConfirmation}
        autoComplete="new-password"
        showLabel={text.showPassword}
        hideLabel={text.hidePassword}
        error={getFormProblemMessage(problems.passwordConfirmation)}
      />
      <p className={styles.warning}>
        <strong className={styles.warningTitle}>{text.recoveryWarningTitle}</strong>
        {text.recoveryWarningText}
      </p>
      <Checkbox
        label={text.recoveryWarningAccept}
        name={AUTH_FIELD.recoveryWarning}
        error={getFormProblemMessage(problems.recoveryWarning)}
      />
      <FormError message={errorMessage} />
      <Button type="submit" isBusy={isSubmitting} busyLabel={text.submitting}>
        {text.registerSubmit}
      </Button>
    </form>
  )
}
