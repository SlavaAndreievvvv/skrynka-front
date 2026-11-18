/** Public API of core/session. */
export {
  isEmailWellFormed,
  isMasterPasswordLongEnough,
  MIN_MASTER_PASSWORD_LENGTH,
  normalizeEmail,
} from './entities/credentials.ts'
export {
  hasFormProblems,
  validateLoginForm,
  validateRegistrationForm,
  type CredentialsFormProblem,
  type CredentialsFormProblems,
  type LoginFormInput,
  type RegistrationFormInput,
} from './entities/credentials-form.ts'
export type { SessionSnapshot } from './entities/session-snapshot.ts'
export {
  AccountExistsError,
  InvalidCredentialsError,
  TooManyAttemptsError,
} from './errors/auth-errors.ts'
export { SessionLockedError } from './errors/session-locked-error.ts'
export { WeakMasterPasswordError } from './errors/weak-master-password-error.ts'
export {
  createLastEmailStore,
  type EmailStorage,
  type LastEmailStore,
} from './services/last-email-store.ts'
export { createSession, type Session, type SessionApi } from './services/session.ts'
