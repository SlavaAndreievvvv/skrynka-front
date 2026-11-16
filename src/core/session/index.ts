/** Public API of core/session. */
export {
  isMasterPasswordLongEnough,
  MIN_MASTER_PASSWORD_LENGTH,
  normalizeEmail,
} from './entities/credentials.ts'
export type { SessionSnapshot } from './entities/session-snapshot.ts'
export {
  AccountExistsError,
  InvalidCredentialsError,
  TooManyAttemptsError,
} from './errors/auth-errors.ts'
export { SessionLockedError } from './errors/session-locked-error.ts'
export { WeakMasterPasswordError } from './errors/weak-master-password-error.ts'
export { createSession, type Session, type SessionApi } from './services/session.ts'
