import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as idle from './index.ts'

describe('core/idle public API', () => {
  it('exposes the auto-lock and its timeout only', () => {
    assert.deepEqual(Object.keys(idle).sort(), ['IDLE_TIMEOUT_MS', 'createAutoLock'])
  })

  it('locks after 5 minutes', () => {
    assert.equal(idle.IDLE_TIMEOUT_MS, 5 * 60 * 1000)
  })
})
