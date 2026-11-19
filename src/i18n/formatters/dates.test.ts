import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { formatDate } from './dates.ts'

describe('formatDate', () => {
  it('writes the day, the month in the genitive and the year in Ukrainian', () => {
    assert.match(formatDate('2026-11-18T10:00:00.000Z'), /^18 листопада 2026/)
  })

  it('shows an unreadable timestamp unchanged instead of "Invalid Date"', () => {
    assert.equal(formatDate('not a date'), 'not a date')
  })
})
