import { base64ToBytes, bytesToBase64 } from './base64.ts'
import { randomBytes } from './random.ts'

export const CIPHER = 'AES-256-GCM'
export const IV_BYTES = 12

/** What the server stores for an entry: both fields are base64. */
export interface EncryptedPayload {
  iv: string
  ciphertext: string
}

/** Wrong key, tampered data or malformed payload. Never carries plaintext. */
export class DecryptionError extends Error {
  constructor() {
    super('Unable to decrypt data')
    this.name = 'DecryptionError'
  }
}

/** JSON → AES-256-GCM with a fresh random IV on every call. */
export async function encryptJson(
  key: CryptoKey,
  data: unknown,
): Promise<EncryptedPayload> {
  const iv = randomBytes(IV_BYTES)
  const plaintext = new TextEncoder().encode(JSON.stringify(data))
  try {
    const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext)
    return { iv: bytesToBase64(iv), ciphertext: bytesToBase64(new Uint8Array(ciphertext)) }
  } finally {
    plaintext.fill(0)
  }
}

/** Throws `DecryptionError` if authentication fails or the payload is malformed. */
export async function decryptJson<T>(
  key: CryptoKey,
  payload: EncryptedPayload,
): Promise<T> {
  let plaintext: Uint8Array<ArrayBuffer>
  try {
    const iv = base64ToBytes(payload.iv)
    if (iv.length !== IV_BYTES) throw new DecryptionError()
    plaintext = new Uint8Array(
      await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        base64ToBytes(payload.ciphertext),
      ),
    )
  } catch {
    throw new DecryptionError()
  }
  try {
    return JSON.parse(new TextDecoder().decode(plaintext)) as T
  } catch {
    throw new DecryptionError()
  } finally {
    plaintext.fill(0)
  }
}
