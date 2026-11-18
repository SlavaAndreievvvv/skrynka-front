/**
 * Public API of core/crypto. Features import from here only;
 * everything else in this folder is an implementation detail.
 */
export { CIPHER, KDF_ALGORITHM } from './entities/algorithms.ts'
export { CHARSET_NAMES, type CharsetName } from './entities/charsets.ts'
export type { EncryptedPayload } from './entities/encryptedPayload.ts'
export { DEFAULT_KDF_ITERATIONS, type KdfParams } from './entities/kdfParams.ts'
export {
  DEFAULT_PASSWORD_OPTIONS,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  type PasswordOptions,
} from './entities/passwordOptions.ts'
export { DecryptionError } from './errors/decryptionError.ts'
export { deriveKeys, type DerivedKeys } from './services/deriveKeys.ts'
export { generatePassword } from './services/generatePassword.ts'
export { generateSalt } from './services/generateSalt.ts'
export { decryptJson, encryptJson } from './services/jsonCipher.ts'
