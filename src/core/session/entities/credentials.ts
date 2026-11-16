export const MIN_MASTER_PASSWORD_LENGTH = 10

/** Same normalization the server applies (trim + lowercase). */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

/** Counted in code points of the NFKC form — exactly what the KDF consumes. */
export function getMasterPasswordLength(password: string): number {
  return [...password.normalize('NFKC')].length
}

export function isMasterPasswordLongEnough(password: string): boolean {
  return getMasterPasswordLength(password) >= MIN_MASTER_PASSWORD_LENGTH
}
