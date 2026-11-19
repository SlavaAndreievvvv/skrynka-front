import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { getSecondsLeft } from './countdown.ts'

describe('getSecondsLeft', () => {
  it('counts whole seconds, rounding up', () => {
    assert.equal(getSecondsLeft(30_000, 0), 30)
    assert.equal(getSecondsLeft(30_000, 1), 30)
    assert.equal(getSecondsLeft(30_000, 29_001), 1)
  })

  it('is 0 at and after the deadline', () => {
    assert.equal(getSecondsLeft(30_000, 30_000), 0)
    assert.equal(getSecondsLeft(30_000, 45_000), 0)
  })
})
