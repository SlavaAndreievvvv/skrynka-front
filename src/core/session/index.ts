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
  validatePasswordChangeForm,
  validateRegistrationForm,
  type CredentialsFormProblem,
  type CredentialsFormProblems,
  type LoginFormInput,
  type PasswordChangeFormInput,
  type RegistrationFormInput,
} from './entities/credentialsForm.ts'
export type { SessionSnapshot } from './entities/sessionSnapshot.ts'
export {
  AccountExistsError,
  InvalidCredentialsError,
  TooManyAttemptsError,
} from './errors/authErrors.ts'
export { InvalidCurrentPasswordError, VaultChangedError } from './errors/passwordChangeErrors.ts'
export { SessionLockedError } from './errors/sessionLockedError.ts'
export { WeakMasterPasswordError } from './errors/weakMasterPasswordError.ts'
export {
  createLastEmailStore,
  type EmailStorage,
  type LastEmailStore,
} from './services/lastEmailStore.ts'
export { createSession, type Session, type SessionApi } from './services/session.ts'
