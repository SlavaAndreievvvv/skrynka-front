import { isEmailWellFormed, isMasterPasswordLongEnough } from './credentials.ts'

export interface LoginFormInput {
  email: string
  password: string
}

export interface RegistrationFormInput extends LoginFormInput {
  passwordConfirmation: string
  isRecoveryWarningAccepted: boolean
}

export type CredentialsFormProblem =
  | 'email-invalid'
  | 'password-missing'
  | 'password-too-short'
  | 'passwords-differ'
  | 'warning-not-accepted'

/** At most one problem per field, so the UI can show it next to that field. */
export interface CredentialsFormProblems {
  email?: CredentialsFormProblem
  password?: CredentialsFormProblem
  passwordConfirmation?: CredentialsFormProblem
  recoveryWarning?: CredentialsFormProblem
}

export function hasFormProblems(problems: CredentialsFormProblems): boolean {
  return Object.keys(problems).length > 0
}

/** Login checks only presence and shape; a wrong password is the server's answer. */
export function validateLoginForm({ email, password }: LoginFormInput): CredentialsFormProblems {
  const problems: CredentialsFormProblems = {}
  if (!isEmailWellFormed(email)) problems.email = 'email-invalid'
  if (password === '') problems.password = 'password-missing'
  return problems
}

export function validateRegistrationForm(input: RegistrationFormInput): CredentialsFormProblems {
  const problems: CredentialsFormProblems = {}
  if (!isEmailWellFormed(input.email)) problems.email = 'email-invalid'
  if (!isMasterPasswordLongEnough(input.password)) problems.password = 'password-too-short'
  if (input.passwordConfirmation !== input.password) {
    problems.passwordConfirmation = 'passwords-differ'
  }
  if (!input.isRecoveryWarningAccepted) problems.recoveryWarning = 'warning-not-accepted'
  return problems
}
