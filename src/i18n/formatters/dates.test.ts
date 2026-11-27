import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { setLocale } from '../locale/localeState.ts'
import { formatDate } from './dates.ts'

describe('formatDate', () => {
  afterEach(() => setLocale('uk'))

  it('writes the day, the month in the genitive and the year in Ukrainian', () => {
    assert.match(formatDate('2026-11-18T10:00:00.000Z'), /^18 листопада 2026/)
  })

  it('shows an unreadable timestamp unchanged instead of "Invalid Date"', () => {
    assert.equal(formatDate('not a date'), 'not a date')
  })

  it('writes the date the English way when the interface is English', () => {
    setLocale('en')
    assert.equal(formatDate('2026-11-18T10:00:00.000Z'), 'November 18, 2026')
  })
})
