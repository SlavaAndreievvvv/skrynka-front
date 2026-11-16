import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  isMasterPasswordLongEnough,
  getMasterPasswordLength,
  normalizeEmail,
} from './credentials.ts'

describe('normalizeEmail', () => {
  it('trims and lowercases like the server', () => {
    assert.equal(normalizeEmail('  Foo@Example.COM \n'), 'foo@example.com')
  })
})

describe('master password length', () => {
  it('counts code points, not UTF-16 units', () => {
    assert.equal(getMasterPasswordLength('🔐🔐🔐'), 3)
  })

  it('counts the NFKC form the KDF uses', () => {
    assert.equal(getMasterPasswordLength('ﬁ'), 2) // "ﬁ" → "fi"
  })

  it('requires at least 10 characters', () => {
    assert.equal(isMasterPasswordLongEnough('123456789'), false)
    assert.equal(isMasterPasswordLongEnough('1234567890'), true)
    assert.equal(isMasterPasswordLongEnough('ґєїі ґєїі ґ'), true)
  })
})
