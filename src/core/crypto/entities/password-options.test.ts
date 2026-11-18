import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { CHARSETS } from './charsets.ts'
import {
  assertPasswordLength,
  DEFAULT_PASSWORD_OPTIONS,
  getEnabledCharsets,
} from './password-options.ts'

describe('password options', () => {
  it('accepts lengths 8..128 and rejects anything else', () => {
    for (const length of [8, 20, 128]) assert.doesNotThrow(() => assertPasswordLength(length))
    for (const length of [7, 129, 12.5, Number.NaN]) {
      assert.throws(() => assertPasswordLength(length), RangeError)
    }
  })

  it('returns the alphabets of enabled sets in a stable order', () => {
    assert.deepEqual(getEnabledCharsets(DEFAULT_PASSWORD_OPTIONS), Object.values(CHARSETS))
    assert.deepEqual(
      getEnabledCharsets({ ...DEFAULT_PASSWORD_OPTIONS, upper: false, symbols: false }),
      [CHARSETS.lower, CHARSETS.digits],
    )
  })

  it('requires at least one enabled set', () => {
    const noSets = { length: 20, lower: false, upper: false, digits: false, symbols: false }
    assert.throws(() => getEnabledCharsets(noSets), RangeError)
  })
})
