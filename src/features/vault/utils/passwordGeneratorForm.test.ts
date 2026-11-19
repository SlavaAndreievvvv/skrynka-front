import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '#core/crypto/index.ts'
import { hasEnabledCharset, parsePasswordLength } from './passwordGeneratorForm.ts'

describe('parsePasswordLength', () => {
  it('accepts whole numbers within the bounds (spaces around are fine)', () => {
    assert.equal(parsePasswordLength(String(MIN_PASSWORD_LENGTH)), MIN_PASSWORD_LENGTH)
    assert.equal(parsePasswordLength(` ${MAX_PASSWORD_LENGTH} `), MAX_PASSWORD_LENGTH)
    assert.equal(parsePasswordLength('20'), 20)
  })

  it('rejects out-of-range, fractional, signed, empty and non-numeric input', () => {
    for (const lengthText of [
      String(MIN_PASSWORD_LENGTH - 1),
      String(MAX_PASSWORD_LENGTH + 1),
      '20.5',
      '-20',
      '+20',
      '1e2',
      '',
      'twenty',
    ]) {
      assert.equal(parsePasswordLength(lengthText), null, lengthText)
    }
  })
})

describe('hasEnabledCharset', () => {
  it('is true when at least one set is on', () => {
    assert.equal(hasEnabledCharset({ lower: false, upper: false, digits: true, symbols: false }), true)
    assert.equal(hasEnabledCharset({ lower: false, upper: false, digits: false, symbols: false }), false)
  })
})
