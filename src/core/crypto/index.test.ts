import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as cryptoApi from './index.ts'

describe('core/crypto public API', () => {
  it('exposes exactly what features need (internals stay private)', () => {
    assert.deepEqual(Object.keys(cryptoApi).sort(), [
      'CHARSET_NAMES',
      'CIPHER',
      'DEFAULT_KDF_ITERATIONS',
      'DEFAULT_PASSWORD_OPTIONS',
      'DecryptionError',
      'KDF_ALGORITHM',
      'MAX_PASSWORD_LENGTH',
      'MIN_PASSWORD_LENGTH',
      'decryptJson',
      'deriveKeys',
      'encryptJson',
      'generatePassword',
      'generateSalt',
    ])
  })

  it('backup metadata names match the spec', () => {
    assert.equal(cryptoApi.KDF_ALGORITHM, 'PBKDF2-SHA256')
    assert.equal(cryptoApi.CIPHER, 'AES-256-GCM')
    assert.equal(cryptoApi.DEFAULT_KDF_ITERATIONS, 600_000)
  })
})
