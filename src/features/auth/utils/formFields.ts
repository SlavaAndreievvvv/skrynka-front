import type {
  LoginFormInput,
  PasswordChangeFormInput,
  RegistrationFormInput,
} from '#core/session/index.ts'

/** Input names shared by the auth forms (they match the keys of CredentialsFormProblems). */
export const AUTH_FIELD = {
  email: 'email',
  password: 'password',
  passwordConfirmation: 'passwordConfirmation',
  recoveryWarning: 'recoveryWarning',
  currentPassword: 'currentPassword',
  newPassword: 'newPassword',
  newPasswordConfirmation: 'newPasswordConfirmation',
} as const

export type AuthField = (typeof AUTH_FIELD)[keyof typeof AUTH_FIELD]

const AUTH_FIELDS: readonly string[] = Object.values(AUTH_FIELD)
const SECRET_FIELDS = [
  AUTH_FIELD.password,
  AUTH_FIELD.passwordConfirmation,
  AUTH_FIELD.currentPassword,
  AUTH_FIELD.newPassword,
  AUTH_FIELD.newPasswordConfirmation,
] as const

export function isAuthField(name: string): name is AuthField {
  return AUTH_FIELDS.includes(name)
}

export function isSecretField(field: AuthField): boolean {
  return SECRET_FIELDS.some((secretField) => secretField === field)
}

/** Boundary: FormData values may be File objects or missing. */
export function readFormText(formData: FormData, field: string): string {
  const fieldValue = formData.get(field)
  return typeof fieldValue === 'string' ? fieldValue : ''
}

export function readFormFlag(formData: FormData, field: string): boolean {
  return formData.get(field) !== null
}

/** Values for validateLoginForm / session.unlock — read on demand, never kept in state. */
export function readLoginForm(formData: FormData): LoginFormInput {
  return {
    email: readFormText(formData, AUTH_FIELD.email),
    password: readFormText(formData, AUTH_FIELD.password),
  }
}

export function readRegistrationForm(formData: FormData): RegistrationFormInput {
  return {
    ...readLoginForm(formData),
    passwordConfirmation: readFormText(formData, AUTH_FIELD.passwordConfirmation),
    isRecoveryWarningAccepted: readFormFlag(formData, AUTH_FIELD.recoveryWarning),
  }
}

export function readPasswordChangeForm(formData: FormData): PasswordChangeFormInput {
  return {
    currentPassword: readFormText(formData, AUTH_FIELD.currentPassword),
    newPassword: readFormText(formData, AUTH_FIELD.newPassword),
    newPasswordConfirmation: readFormText(formData, AUTH_FIELD.newPasswordConfirmation),
  }
}

/**
 * Empties the master-password inputs after a failed attempt, so a rejected
 * secret does not linger in the DOM. On success the form unmounts anyway.
 */
export function clearSecretFields(form: HTMLFormElement): void {
  for (const field of SECRET_FIELDS) {
    const input = form.elements.namedItem(field)
    if (input instanceof HTMLInputElement) input.value = ''
  }
}
