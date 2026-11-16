import { base64ToBytes, bytesToBase64 } from './base64.ts'
import { randomBytes } from './random.ts'

/**
 * Key derivation (see CLAUDE.md "Виведення ключів на клієнті"):
 *
 *   NFKC(password) + kdfSalt ──PBKDF2-SHA256──▶ masterKey (256 bit)
 *   masterKey ──HKDF-SHA256 "skrynka/enc"──▶ encKey  (AES-256-GCM, non-extractable)
 *   masterKey ──HKDF-SHA256 "skrynka/auth"─▶ authKey (32 bytes, base64, sent to the server)
 */

export const KDF_ALGORITHM = 'PBKDF2-SHA256'
export const DEFAULT_KDF_ITERATIONS = 600_000
export const KDF_SALT_BYTES = 16

/**
 * Same bounds the server enforces. Checked on the client too: KDF params come
 * from /auth/prelogin, and a hostile server must not be able to weaken them.
 */
export const MIN_KDF_ITERATIONS = 100_000
export const MAX_KDF_ITERATIONS = 5_000_000

const KEY_BITS = 256
const HKDF_SALT = new Uint8Array(32) // 32 zero bytes
const ENC_INFO = 'skrynka/enc'
const AUTH_INFO = 'skrynka/auth'

const utf8 = new TextEncoder()

export interface DerivedKeys {
  /** AES-256-GCM key; non-extractable, never leaves the browser. */
  encKey: CryptoKey
  /** base64 of 32 bytes; sent to the server instead of the password. */
  authKey: string
}

export function randomSalt(): string {
  return bytesToBase64(randomBytes(KDF_SALT_BYTES))
}

export async function deriveKeys(
  password: string,
  kdfSalt: string,
  iterations: number,
): Promise<DerivedKeys> {
  assertKdfParams(kdfSalt, iterations)

  const masterKey = await deriveMasterKey(password, kdfSalt, iterations)
  const encKey = await crypto.subtle.deriveKey(
    hkdf(ENC_INFO),
    masterKey,
    { name: 'AES-GCM', length: KEY_BITS },
    false,
    ['encrypt', 'decrypt'],
  )
  const authBytes = new Uint8Array(
    await crypto.subtle.deriveBits(hkdf(AUTH_INFO), masterKey, KEY_BITS),
  )
  return { encKey, authKey: bytesToBase64(authBytes) }
}

async function deriveMasterKey(
  password: string,
  kdfSalt: string,
  iterations: number,
): Promise<CryptoKey> {
  const passwordBytes = utf8.encode(password.normalize('NFKC'))
  try {
    const passwordKey = await crypto.subtle.importKey(
      'raw',
      passwordBytes,
      'PBKDF2',
      false,
      ['deriveBits'],
    )
    const masterBytes = new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt: base64ToBytes(kdfSalt), iterations },
        passwordKey,
        KEY_BITS,
      ),
    )
    try {
      return await crypto.subtle.importKey('raw', masterBytes, 'HKDF', false, [
        'deriveKey',
        'deriveBits',
      ])
    } finally {
      masterBytes.fill(0) // importKey copies; wipe our copy
    }
  } finally {
    passwordBytes.fill(0)
  }
}

function hkdf(info: string): HkdfParams {
  return { name: 'HKDF', hash: 'SHA-256', salt: HKDF_SALT, info: utf8.encode(info) }
}

function assertKdfParams(kdfSalt: string, iterations: number): void {
  if (
    !Number.isInteger(iterations) ||
    iterations < MIN_KDF_ITERATIONS ||
    iterations > MAX_KDF_ITERATIONS
  ) {
    throw new RangeError('Unsupported KDF iteration count')
  }
  let saltLength: number
  try {
    saltLength = base64ToBytes(kdfSalt).length
  } catch {
    saltLength = -1
  }
  if (saltLength !== KDF_SALT_BYTES) {
    throw new RangeError('KDF salt must be base64 of 16 bytes')
  }
}
