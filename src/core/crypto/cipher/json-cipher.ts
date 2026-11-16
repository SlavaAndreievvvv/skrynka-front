import { AES_GCM, IV_BYTES } from '../algorithms.ts'
import { base64ToBytes, bytesToBase64 } from '../bytes/base64.ts'
import { getRandomBytes } from '../bytes/random.ts'
import { withWiped } from '../bytes/wipe.ts'
import { DecryptionError } from './decryption-error.ts'

/** What the server stores for an entry; both fields are base64. */
export interface EncryptedPayload {
  iv: string
  ciphertext: string
}

/** JSON → AES-256-GCM with a fresh random IV on every call. */
export async function encryptJson(
  key: CryptoKey,
  data: unknown,
): Promise<EncryptedPayload> {
  const iv = getRandomBytes(IV_BYTES)
  const ciphertext = await withWiped(encodeJson(data), (plaintext) =>
    crypto.subtle.encrypt({ name: AES_GCM, iv }, key, plaintext),
  )
  return { iv: bytesToBase64(iv), ciphertext: bytesToBase64(new Uint8Array(ciphertext)) }
}

/**
 * Any failure — malformed payload, wrong key, tampering, invalid JSON —
 * surfaces as a single DecryptionError.
 */
export async function decryptJson<T>(
  key: CryptoKey,
  payload: EncryptedPayload,
): Promise<T> {
  try {
    const { iv, ciphertext } = decodePayload(payload)
    const plaintext = await crypto.subtle.decrypt({ name: AES_GCM, iv }, key, ciphertext)
    return await withWiped(new Uint8Array(plaintext), (bytes) => decodeJson<T>(bytes))
  } catch {
    throw new DecryptionError()
  }
}

function decodePayload(payload: EncryptedPayload) {
  const iv = base64ToBytes(payload.iv)
  if (iv.length !== IV_BYTES) throw new RangeError('Invalid IV length')
  return { iv, ciphertext: base64ToBytes(payload.ciphertext) }
}

function encodeJson(data: unknown): Uint8Array<ArrayBuffer> {
  return new TextEncoder().encode(JSON.stringify(data))
}

function decodeJson<T>(bytes: Uint8Array): T {
  return JSON.parse(new TextDecoder().decode(bytes)) as T
}
