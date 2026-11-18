import assert from 'node:assert/strict'
import { before, describe, it } from 'node:test'
import { base64ToBytes, bytesToBase64 } from '../utils/base64.ts'
import { deriveKeys } from './derive-keys.ts'
import { vectorKeys } from '../testing/vector-keys.ts'
import { VECTOR_V1 as V } from '../testing/vector-v1.ts'
import { DecryptionError } from '../errors/decryption-error.ts'
import { decryptJson, encryptJson } from './json-cipher.ts'

describe('json-cipher', () => {
  let encKey: CryptoKey
  let otherKey: CryptoKey

  before(async () => {
    ;[{ encKey }, { encKey: otherKey }] = await Promise.all([
      vectorKeys(),
      deriveKeys('another password', V),
    ])
  })

  describe('encryptJson', () => {
    it('round-trips JSON with Unicode', async () => {
      const data = { name: 'Пошта', label: 'password', value: 'ґєїі — 🔑 "q"', note: '' }
      assert.deepEqual(await decryptJson(encKey, await encryptJson(encKey, data)), data)
    })

    it('uses a fresh 12-byte IV on every call', async () => {
      const payloads = await Promise.all(
        Array.from({ length: 20 }, () => encryptJson(encKey, { same: 'data' })),
      )
      assert.equal(new Set(payloads.map((p) => p.iv)).size, payloads.length)
      for (const p of payloads) assert.equal(base64ToBytes(p.iv).length, 12)
    })

    it('does not leak plaintext into the payload', async () => {
      const payload = await encryptJson(encKey, { value: 'VISIBLE-SECRET' })
      assert.doesNotMatch(JSON.stringify(payload), /VISIBLE-SECRET/)
    })
  })

  describe('decryptJson', () => {
    it('decrypts the shared test-vector entry', async () => {
      assert.deepEqual(await decryptJson(encKey, V.entry), V.plaintext)
    })

    it('a wrong key → DecryptionError', async () => {
      await assert.rejects(decryptJson(otherKey, V.entry), DecryptionError)
    })

    it('tampered ciphertext → DecryptionError', async () => {
      const bytes = base64ToBytes(V.entry.ciphertext)
      bytes[0] ^= 1
      const tampered = { iv: V.entry.iv, ciphertext: bytesToBase64(bytes) }
      await assert.rejects(decryptJson(encKey, tampered), DecryptionError)
    })

    it('malformed payloads → DecryptionError (never a raw DOMException)', async () => {
      for (const payload of [
        { iv: 'short', ciphertext: V.entry.ciphertext },
        { iv: bytesToBase64(new Uint8Array(16)), ciphertext: V.entry.ciphertext },
        { iv: V.entry.iv, ciphertext: 'not base64!' },
        { iv: V.entry.iv, ciphertext: '' },
      ]) {
        await assert.rejects(decryptJson(encKey, payload), DecryptionError)
      }
    })

    it('the error carries no details', async () => {
      await assert.rejects(decryptJson(otherKey, V.entry), (error: unknown) => {
        assert.ok(error instanceof DecryptionError)
        assert.equal(error.message, 'Unable to decrypt data')
        assert.equal(error.cause, undefined)
        return true
      })
    })
  })
})
