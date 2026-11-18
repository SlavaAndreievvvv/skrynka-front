import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isValidKdfSalt } from '../entities/kdf-params.ts'
import { base64ToBytes } from '../utils/base64.ts'
import { generateSalt } from './generate-salt.ts'

describe('generateSalt', () => {
  it('is base64 of 16 random bytes, accepted by the KDF checks', () => {
    const salts = new Set(Array.from({ length: 50 }, generateSalt))
    assert.equal(salts.size, 50)
    for (const salt of salts) {
      assert.match(salt, /^[A-Za-z0-9+/]{22}==$/)
      assert.equal(base64ToBytes(salt).length, 16)
      assert.equal(isValidKdfSalt(salt), true)
    }
  })
})
