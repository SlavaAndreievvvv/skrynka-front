import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { VECTOR_V1 as V } from './__fixtures__/vector-v1.ts'
import { base64ToBytes } from './base64.ts'
import { deriveKeys, randomSalt } from './keys.ts'

describe('deriveKeys', () => {
  it('produces the shared test-vector authKey', async () => {
    const { authKey } = await deriveKeys(V.password, V.kdfSalt, V.kdfIterations)
    assert.equal(authKey, V.authKey)
  })

  it('normalizes the password with NFKC', async () => {
    const { authKey } = await deriveKeys(
      V.passwordNfkcEquivalent,
      V.kdfSalt,
      V.kdfIterations,
    )
    assert.equal(authKey, V.authKey)
  })

  it('depends on the password and the salt', async () => {
    const wrongPassword = await deriveKeys(`${V.password}x`, V.kdfSalt, V.kdfIterations)
    const otherSalt = await deriveKeys(V.password, randomSalt(), V.kdfIterations)
    assert.notEqual(wrongPassword.authKey, V.authKey)
    assert.notEqual(otherSalt.authKey, V.authKey)
  })

  it('returns a non-extractable AES-256-GCM encKey', async () => {
    const { encKey } = await deriveKeys(V.password, V.kdfSalt, V.kdfIterations)
    assert.equal(encKey.extractable, false)
    assert.deepEqual(encKey.algorithm, { name: 'AES-GCM', length: 256 })
    assert.deepEqual([...encKey.usages].sort(), ['decrypt', 'encrypt'])
    await assert.rejects(crypto.subtle.exportKey('raw', encKey))
  })

  it('authKey is base64 of 32 bytes', async () => {
    const { authKey } = await deriveKeys(V.password, V.kdfSalt, V.kdfIterations)
    assert.match(authKey, /^[A-Za-z0-9+/]{43}=$/)
    assert.equal(base64ToBytes(authKey).length, 32)
  })

  it('refuses KDF params a hostile server could use to weaken keys', async () => {
    for (const iterations of [0, 1, 99_999, 5_000_001, 600_000.5, Number.NaN]) {
      await assert.rejects(deriveKeys(V.password, V.kdfSalt, iterations), RangeError)
    }
    for (const salt of ['', 'AAAA', 'AAECAwQFBgcICQoLDA0O', 'not base64!!!!!!!!!!!!==']) {
      await assert.rejects(deriveKeys(V.password, salt, V.kdfIterations), RangeError)
    }
  })
})

describe('randomSalt', () => {
  it('is base64 of 16 random bytes', () => {
    const salts = new Set(Array.from({ length: 50 }, randomSalt))
    assert.equal(salts.size, 50)
    for (const salt of salts) {
      assert.match(salt, /^[A-Za-z0-9+/]{22}==$/)
      assert.equal(base64ToBytes(salt).length, 16)
    }
  })
})
