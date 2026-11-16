import { base64ToBytes, bytesToBase64 } from '../bytes/base64.ts'
import { getRandomBytes } from '../bytes/random.ts'

/** Same shape as the /auth/prelogin response. */
export interface KdfParams {
  /** base64 of KDF_SALT_BYTES random bytes */
  kdfSalt: string
  kdfIterations: number
}

export const KDF_SALT_BYTES = 16
export const DEFAULT_KDF_ITERATIONS = 600_000
/**
 * The server enforces the same bounds. They are checked on the client too:
 * the params come from /auth/prelogin, and a hostile server must not be able
 * to weaken key derivation (e.g. by sending 1 iteration).
 */
export const MIN_KDF_ITERATIONS = 100_000
export const MAX_KDF_ITERATIONS = 5_000_000

export function generateSalt(): string {
  return bytesToBase64(getRandomBytes(KDF_SALT_BYTES))
}

export function isValidKdfIterations(iterations: number): boolean {
  return (
    Number.isInteger(iterations) &&
    iterations >= MIN_KDF_ITERATIONS &&
    iterations <= MAX_KDF_ITERATIONS
  )
}

export function isValidKdfSalt(salt: string): boolean {
  try {
    return base64ToBytes(salt).length === KDF_SALT_BYTES
  } catch {
    return false
  }
}

export function assertKdfParams({ kdfSalt, kdfIterations }: KdfParams): void {
  if (!isValidKdfIterations(kdfIterations)) {
    throw new RangeError('Unsupported KDF iteration count')
  }
  if (!isValidKdfSalt(kdfSalt)) {
    throw new RangeError(`KDF salt must be base64 of ${KDF_SALT_BYTES} bytes`)
  }
}
