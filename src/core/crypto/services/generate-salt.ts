import { KDF_SALT_BYTES } from '../entities/kdf-params.ts'
import { bytesToBase64 } from '../utils/base64.ts'
import { getRandomBytes } from '../utils/random.ts'

/** A fresh KDF salt for registration: base64 of 16 random bytes. */
export function generateSalt(): string {
  return bytesToBase64(getRandomBytes(KDF_SALT_BYTES))
}
