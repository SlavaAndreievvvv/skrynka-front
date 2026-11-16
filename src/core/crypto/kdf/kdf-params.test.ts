import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { base64ToBytes } from '../bytes/base64.ts'
import {
  assertKdfParams,
  DEFAULT_KDF_ITERATIONS,
  isValidKdfIterations,
  isValidKdfSalt,
  generateSalt,
} from './kdf-params.ts'

describe('generateSalt', () => {
  it('is base64 of 16 random bytes', () => {
    const salts = new Set(Array.from({ length: 50 }, generateSalt))
    assert.equal(salts.size, 50)
    for (const salt of salts) {
      assert.match(salt, /^[A-Za-z0-9+/]{22}==$/)
      assert.equal(base64ToBytes(salt).length, 16)
    }
  })
})

describe('isValidKdfIterations', () => {
  it('accepts the 100k..5M range', () => {
    for (const n of [100_000, DEFAULT_KDF_ITERATIONS, 5_000_000]) {
      assert.equal(isValidKdfIterations(n), true)
    }
  })

  it('rejects values a hostile server could use to weaken keys', () => {
    for (const n of [0, 1, 99_999, 5_000_001, 600_000.5, Number.NaN, Infinity]) {
      assert.equal(isValidKdfIterations(n), false, String(n))
    }
  })
})

describe('isValidKdfSalt', () => {
  it('accepts exactly 16 bytes of base64', () => {
    assert.equal(isValidKdfSalt(generateSalt()), true)
  })

  it('rejects other sizes and malformed input', () => {
    for (const salt of ['', 'AAAA', 'AAECAwQFBgcICQoLDA0O', 'not base64!!!!!!!!!!!!==']) {
      assert.equal(isValidKdfSalt(salt), false, salt)
    }
  })
})

describe('assertKdfParams', () => {
  it('passes valid params and throws RangeError otherwise', () => {
    const valid = { kdfSalt: generateSalt(), kdfIterations: DEFAULT_KDF_ITERATIONS }
    assert.doesNotThrow(() => assertKdfParams(valid))
    assert.throws(() => assertKdfParams({ ...valid, kdfIterations: 1 }), RangeError)
    assert.throws(() => assertKdfParams({ ...valid, kdfSalt: 'AAAA' }), RangeError)
  })
})
