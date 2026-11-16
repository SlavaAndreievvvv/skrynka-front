import assert from 'node:assert/strict'
import { before, describe, it } from 'node:test'
import { VECTOR_V1 as V } from './__fixtures__/vector-v1.ts'
import { base64ToBytes, bytesToBase64 } from './base64.ts'
import { DecryptionError, decryptJson, encryptJson } from './cipher.ts'
import { deriveKeys } from './keys.ts'

describe('cipher', () => {
  let encKey: CryptoKey
  let otherKey: CryptoKey

  before(async () => {
    encKey = (await deriveKeys(V.password, V.kdfSalt, V.kdfIterations)).encKey
    otherKey = (await deriveKeys('another password', V.kdfSalt, V.kdfIterations)).encKey
  })

  it('decrypts the shared test-vector entry', async () => {
    assert.deepEqual(await decryptJson(encKey, V.entry), V.plaintext)
  })

  it('round-trips JSON with Unicode', async () => {
    const data = { name: 'Пошта', label: 'password', value: 'ґєїі — 🔑 "quotes"', note: '' }
    assert.deepEqual(await decryptJson(encKey, await encryptJson(encKey, data)), data)
  })

  it('uses a fresh 12-byte IV on every encryption', async () => {
    const payloads = await Promise.all(
      Array.from({ length: 20 }, () => encryptJson(encKey, { same: 'data' })),
    )
    const ivs = new Set(payloads.map((p) => p.iv))
    assert.equal(ivs.size, payloads.length)
    for (const p of payloads) assert.equal(base64ToBytes(p.iv).length, 12)
  })

  it('does not leak plaintext into the payload', async () => {
    const payload = await encryptJson(encKey, { value: 'VISIBLE-SECRET' })
    assert.doesNotMatch(JSON.stringify(payload), /VISIBLE-SECRET/)
  })

  it('a wrong key fails with DecryptionError', async () => {
    await assert.rejects(decryptJson(otherKey, V.entry), DecryptionError)
  })

  it('tampered ciphertext fails with DecryptionError', async () => {
    const bytes = base64ToBytes(V.entry.ciphertext)
    bytes[0] ^= 1
    await assert.rejects(
      decryptJson(encKey, { iv: V.entry.iv, ciphertext: bytesToBase64(bytes) }),
      DecryptionError,
    )
  })

  it('malformed payloads fail with DecryptionError (not a raw DOMException)', async () => {
    for (const payload of [
      { iv: 'short', ciphertext: V.entry.ciphertext },
      { iv: bytesToBase64(new Uint8Array(16)), ciphertext: V.entry.ciphertext },
      { iv: V.entry.iv, ciphertext: 'not base64!' },
      { iv: V.entry.iv, ciphertext: '' },
    ]) {
      await assert.rejects(decryptJson(encKey, payload), DecryptionError)
    }
  })

  it('DecryptionError never carries plaintext or key material', async () => {
    const err = await decryptJson(otherKey, V.entry).catch((e: unknown) => e)
    assert.ok(err instanceof DecryptionError)
    assert.equal(err.message, 'Unable to decrypt data')
  })
})
