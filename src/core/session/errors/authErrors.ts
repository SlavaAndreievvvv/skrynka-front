/**
 * Domain errors of signing in / signing up. Mapped from HTTP statuses in one
 * place (map-auth-error.ts); the original ApiError is kept in `cause`.
 */

/** Wrong email or master password (401 from /auth/login). */
export class InvalidCredentialsError extends Error {
  constructor(options?: ErrorOptions) {
    super('Invalid email or master password', options)
    this.name = 'InvalidCredentialsError'
  }
}

/** The email is already registered (409 from /auth/register). */
export class AccountExistsError extends Error {
  constructor(options?: ErrorOptions) {
    super('An account with this email already exists', options)
    this.name = 'AccountExistsError'
  }
}

/** Rate limit hit on /auth/* (429). */
export class TooManyAttemptsError extends Error {
  constructor(options?: ErrorOptions) {
    super('Too many attempts, try again later', options)
    this.name = 'TooManyAttemptsError'
  }
}
