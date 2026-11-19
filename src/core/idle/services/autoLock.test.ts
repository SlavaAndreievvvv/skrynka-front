import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createFakeScheduler } from '#core/common/testing/fakeScheduler.ts'
import { IDLE_TIMEOUT_MS } from '../entities/idleConfig.ts'
import { CountingEventTarget } from '../testing/countingEventTarget.ts'
import { createAutoLock } from './autoLock.ts'

function setup() {
  const fake = createFakeScheduler()
  const target = new CountingEventTarget()
  let lockCalls = 0
  const autoLock = createAutoLock({ target, scheduler: fake.scheduler, onIdle: () => lockCalls++ })
  return { fake, target, autoLock, lockCalls: () => lockCalls }
}

describe('createAutoLock', () => {
  it('locks after 5 minutes without activity — exactly once, then cleans up', () => {
    const { fake, target, autoLock, lockCalls } = setup()
    autoLock.start()
    fake.advanceBy(IDLE_TIMEOUT_MS)

    assert.equal(lockCalls(), 1)
    assert.equal(target.listenerCount, 0)
    assert.equal(fake.countPendingTimers(), 0)
  })

  it('user activity postpones the lock', () => {
    const { fake, target, autoLock, lockCalls } = setup()
    autoLock.start()
    for (let minute = 0; minute < 10; minute++) {
      fake.advanceBy(60_000)
      target.dispatchEvent(new Event('keydown'))
    }
    assert.equal(lockCalls(), 0)

    fake.advanceBy(IDLE_TIMEOUT_MS)
    assert.equal(lockCalls(), 1)
  })

  it('start is idempotent and stop removes everything', () => {
    const { fake, target, autoLock, lockCalls } = setup()
    autoLock.start()
    autoLock.start()
    assert.equal(fake.countPendingTimers(), 1)

    autoLock.stop()
    assert.equal(target.listenerCount, 0)
    fake.advanceBy(IDLE_TIMEOUT_MS * 2)
    assert.equal(lockCalls(), 0)
  })

  it('can be started again after it fired', () => {
    const { fake, autoLock, lockCalls } = setup()
    autoLock.start()
    fake.advanceBy(IDLE_TIMEOUT_MS)
    autoLock.start()
    fake.advanceBy(IDLE_TIMEOUT_MS)
    assert.equal(lockCalls(), 2)
  })
})
