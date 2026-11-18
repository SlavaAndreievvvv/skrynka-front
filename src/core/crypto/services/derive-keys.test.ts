import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { base64ToBytes } from '../utils/base64.ts'
import { vectorKeys } from '../testing/vector-keys.ts'
import { VECTOR_V1 as V } from '../testing/vector-v1.ts'
import { deriveKeys } from './derive-keys.ts'
import { generateSalt } from './generate-salt.ts'

describe('deriveKeys', () => {
  it('produces the shared test-vector authKey', async () => {
    assert.equal((await vectorKeys()).authKey, V.authKey)
  })

  it('normalizes the password with NFKC', async () => {
    const { authKey } = await deriveKeys(V.passwordNfkcEquivalent, V)
    assert.equal(authKey, V.authKey)
  })

  it('depends on both the password and the salt', async () => {
    const [otherPassword, otherSalt] = await Promise.all([
      deriveKeys(`${V.password}x`, V),
      deriveKeys(V.password, { ...V, kdfSalt: generateSalt() }),
    ])
    assert.notEqual(otherPassword.authKey, V.authKey)
    assert.notEqual(otherSalt.authKey, V.authKey)
  })

  it('authKey is base64 of 32 bytes', async () => {
    const { authKey } = await vectorKeys()
    assert.match(authKey, /^[A-Za-z0-9+/]{43}=$/)
    assert.equal(base64ToBytes(authKey).length, 32)
  })

  it('encKey is a non-extractable AES-256-GCM key', async () => {
    const { encKey } = await vectorKeys()
    assert.equal(encKey.extractable, false)
    assert.deepEqual(encKey.algorithm, { name: 'AES-GCM', length: 256 })
    assert.deepEqual([...encKey.usages].sort(), ['decrypt', 'encrypt'])
    await assert.rejects(crypto.subtle.exportKey('raw', encKey))
  })

  it('refuses invalid KDF params before doing any work', async () => {
    await assert.rejects(deriveKeys(V.password, { ...V, kdfIterations: 1 }), RangeError)
    await assert.rejects(deriveKeys(V.password, { ...V, kdfSalt: 'AAAA' }), RangeError)
  })
})
