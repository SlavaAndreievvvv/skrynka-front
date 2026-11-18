import { AES_GCM, HASH, HKDF, KEY_BITS, PBKDF2 } from '../entities/algorithms.ts'
import { bytesToBase64, base64ToBytes } from '../utils/base64.ts'
import { withWiped } from '../utils/wipe.ts'
import { assertKdfParams, type KdfParams } from '../entities/kdf-params.ts'

/**
 *   NFKC(password) + kdfSalt ──PBKDF2-SHA256──▶ masterKey (256 bit)
 *   masterKey ──HKDF-SHA256 "skrynka/enc"──▶ encKey  (AES-256-GCM, non-extractable)
 *   masterKey ──HKDF-SHA256 "skrynka/auth"─▶ authKey (32 bytes, base64 → server)
 */

export interface DerivedKeys {
  /** Encrypts entries; non-extractable, never leaves the browser. */
  encKey: CryptoKey
  /** base64 of 32 bytes; sent to the server instead of the password. */
  authKey: string
}

const HKDF_SALT = new Uint8Array(32) // 32 zero bytes
const HKDF_INFO = { enc: 'skrynka/enc', auth: 'skrynka/auth' } as const

const utf8Encoder = new TextEncoder()

export async function deriveKeys(
  password: string,
  params: KdfParams,
): Promise<DerivedKeys> {
  assertKdfParams(params)
  const masterKey = await deriveMasterKey(password, params)
  const [encKey, authKey] = await Promise.all([
    deriveEncKey(masterKey),
    deriveAuthKey(masterKey),
  ])
  return { encKey, authKey }
}

async function deriveMasterKey(
  password: string,
  { kdfSalt, kdfIterations }: KdfParams,
): Promise<CryptoKey> {
  const passwordKey = await withWiped(utf8Encoder.encode(password.normalize('NFKC')), (bytes) =>
    crypto.subtle.importKey('raw', bytes, PBKDF2, false, ['deriveBits']),
  )
  const masterBits = await crypto.subtle.deriveBits(
    { name: PBKDF2, hash: HASH, salt: base64ToBytes(kdfSalt), iterations: kdfIterations },
    passwordKey,
    KEY_BITS,
  )
  return withWiped(new Uint8Array(masterBits), (bytes) =>
    crypto.subtle.importKey('raw', bytes, HKDF, false, ['deriveKey', 'deriveBits']),
  )
}

function deriveEncKey(masterKey: CryptoKey): Promise<CryptoKey> {
  return crypto.subtle.deriveKey(
    buildHkdfParams(HKDF_INFO.enc),
    masterKey,
    { name: AES_GCM, length: KEY_BITS },
    false,
    ['encrypt', 'decrypt'],
  )
}

async function deriveAuthKey(masterKey: CryptoKey): Promise<string> {
  const bits = await crypto.subtle.deriveBits(buildHkdfParams(HKDF_INFO.auth), masterKey, KEY_BITS)
  return bytesToBase64(new Uint8Array(bits))
}

function buildHkdfParams(info: string): HkdfParams {
  return { name: HKDF, hash: HASH, salt: HKDF_SALT, info: utf8Encoder.encode(info) }
}
