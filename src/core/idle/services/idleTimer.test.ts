import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createFakeScheduler } from '#core/common/testing/fakeScheduler.ts'
import { createIdleTimer } from './idleTimer.ts'

function setup() {
  const fake = createFakeScheduler()
  let idleCalls = 0
  const timer = createIdleTimer({ timeoutMs: 1_000, scheduler: fake.scheduler, onIdle: () => idleCalls++ })
  return { fake, timer, idleCalls: () => idleCalls }
}

describe('createIdleTimer', () => {
  it('fires once after the timeout', () => {
    const { fake, timer, idleCalls } = setup()
    timer.start()
    fake.advanceBy(999)
    assert.equal(idleCalls(), 0)
    fake.advanceBy(1)
    assert.equal(idleCalls(), 1)
    fake.advanceBy(10_000)
    assert.equal(idleCalls(), 1)
  })

  it('reset restarts the countdown', () => {
    const { fake, timer, idleCalls } = setup()
    timer.start()
    fake.advanceBy(800)
    timer.reset()
    fake.advanceBy(800)
    assert.equal(idleCalls(), 0)
    fake.advanceBy(200)
    assert.equal(idleCalls(), 1)
  })

  it('reset does nothing when the timer is not running', () => {
    const { fake, timer, idleCalls } = setup()
    timer.reset()
    fake.advanceBy(5_000)
    assert.equal(idleCalls(), 0)
  })

  it('stop cancels the pending countdown', () => {
    const { fake, timer, idleCalls } = setup()
    timer.start()
    timer.stop()
    fake.advanceBy(5_000)
    assert.equal(idleCalls(), 0)
    assert.equal(fake.countPendingTimers(), 0)
  })
})
