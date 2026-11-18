import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { formatEntryCount } from './plural.ts'

describe('formatEntryCount', () => {
  it('follows Ukrainian plural rules', () => {
    const cases = [
      [0, '0 записів'],
      [1, '1 запис'],
      [2, '2 записи'],
      [4, '4 записи'],
      [5, '5 записів'],
      [11, '11 записів'],
      [14, '14 записів'],
      [21, '21 запис'],
      [22, '22 записи'],
      [25, '25 записів'],
      [101, '101 запис'],
      [111, '111 записів'],
    ] as const
    for (const [count, expected] of cases) assert.equal(formatEntryCount(count), expected)
  })
})
