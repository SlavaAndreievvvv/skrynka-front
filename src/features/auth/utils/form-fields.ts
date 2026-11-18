/** Input names shared by the auth forms. */
export const AUTH_FIELD = {
  email: 'email',
  password: 'password',
  passwordConfirmation: 'passwordConfirmation',
  recoveryWarning: 'recoveryWarning',
} as const

const SECRET_FIELDS = [AUTH_FIELD.password, AUTH_FIELD.passwordConfirmation] as const

/** Boundary: FormData values may be File objects or missing. */
export function readFormText(formData: FormData, field: string): string {
  const fieldValue = formData.get(field)
  return typeof fieldValue === 'string' ? fieldValue : ''
}

export function readFormFlag(formData: FormData, field: string): boolean {
  return formData.get(field) !== null
}

/**
 * Empties the master-password inputs right after a submit attempt, so the
 * secret does not linger in the DOM while the vault is open or the form waits.
 */
export function clearSecretFields(form: HTMLFormElement): void {
  for (const field of SECRET_FIELDS) {
    const input = form.elements.namedItem(field)
    if (input instanceof HTMLInputElement) input.value = ''
  }
}
