import { AES_GCM, IV_BYTES } from '../entities/algorithms.ts'
import type { EncryptedPayload } from '../entities/encrypted-payload.ts'
import { DecryptionError } from '../errors/decryption-error.ts'
import { bytesToBase64, base64ToBytes } from '../utils/base64.ts'
import { getRandomBytes } from '../utils/random.ts'
import { withWiped } from '../utils/wipe.ts'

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
