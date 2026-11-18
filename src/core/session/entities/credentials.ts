export const MIN_MASTER_PASSWORD_LENGTH = 10
export const MAX_EMAIL_LENGTH = 254

/** A quick shape check for the UI; the server performs the full validation. */
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Same normalization the server applies (trim + lowercase). */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function isEmailWellFormed(email: string): boolean {
  const normalizedEmail = normalizeEmail(email)
  return normalizedEmail.length <= MAX_EMAIL_LENGTH && EMAIL_SHAPE.test(normalizedEmail)
}

/** Counted in code points of the NFKC form — exactly what the KDF consumes. */
export function getMasterPasswordLength(password: string): number {
  return [...password.normalize('NFKC')].length
}

export function isMasterPasswordLongEnough(password: string): boolean {
  return getMasterPasswordLength(password) >= MIN_MASTER_PASSWORD_LENGTH
}
