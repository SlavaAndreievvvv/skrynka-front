import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { setLocale } from '../locale/localeState.ts'
import { formatInteger } from './numbers.ts'

/** Intl uses a no-break space between digit groups; compare with a plain one. */
const withPlainSpaces = (text: string) => text.replace(/\s/g, ' ')

describe('formatInteger', () => {
  afterEach(() => setLocale('uk'))

  it('groups thousands the Ukrainian way', () => {
    assert.equal(withPlainSpaces(formatInteger(600_000)), '600 000')
    assert.equal(withPlainSpaces(formatInteger(5_000_000)), '5 000 000')
    assert.equal(formatInteger(42), '42')
  })

  it('never wraps between digit groups', () => {
    assert.doesNotMatch(formatInteger(600_000), / /)
  })

  it('groups thousands with commas in English', () => {
    setLocale('en')
    assert.equal(formatInteger(600_000), '600,000')
  })
})
