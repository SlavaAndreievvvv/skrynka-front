import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { isLocale, pickLocale } from './locales.ts'

describe('isLocale', () => {
  it('accepts only the languages the interface has', () => {
    assert.equal(isLocale('uk'), true)
    assert.equal(isLocale('en'), true)
    for (const candidate of ['ru', 'UK', 'uk-UA', '', null, undefined, 42]) {
      assert.equal(isLocale(candidate), false, String(candidate))
    }
  })
})

describe('pickLocale', () => {
  it('keeps the saved choice over the browser languages', () => {
    assert.equal(pickLocale('en', ['uk-UA', 'uk']), 'en')
    assert.equal(pickLocale('uk', ['en-US']), 'uk')
  })

  it('takes the first browser language we have, ignoring region and case', () => {
    assert.equal(pickLocale(null, ['uk-UA', 'en']), 'uk')
    assert.equal(pickLocale(null, ['de-DE', 'UK', 'en']), 'uk')
    assert.equal(pickLocale(null, ['en-GB', 'uk']), 'en')
  })

  it('ignores a saved value that is not a language we have', () => {
    assert.equal(pickLocale('ru', ['uk']), 'uk')
  })

  it('falls back to English', () => {
    assert.equal(pickLocale(null, ['de', 'pl']), 'en')
    assert.equal(pickLocale(null, []), 'en')
  })
})
