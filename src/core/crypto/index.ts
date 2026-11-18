/**
 * Public API of core/crypto. Features import from here only;
 * everything else in this folder is an implementation detail.
 */
export { CIPHER, KDF_ALGORITHM } from './entities/algorithms.ts'
export { CHARSET_NAMES, type CharsetName } from './entities/charsets.ts'
export type { EncryptedPayload } from './entities/encrypted-payload.ts'
export { DEFAULT_KDF_ITERATIONS, type KdfParams } from './entities/kdf-params.ts'
export {
  DEFAULT_PASSWORD_OPTIONS,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  type PasswordOptions,
} from './entities/password-options.ts'
export { DecryptionError } from './errors/decryption-error.ts'
export { deriveKeys, type DerivedKeys } from './services/derive-keys.ts'
export { generatePassword } from './services/generate-password.ts'
export { generateSalt } from './services/generate-salt.ts'
export { decryptJson, encryptJson } from './services/json-cipher.ts'
