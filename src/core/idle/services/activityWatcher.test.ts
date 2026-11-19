import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createFakeScheduler } from '#core/common/testing/fakeScheduler.ts'
import { ACTIVITY_EVENTS } from '../entities/idleConfig.ts'
import { CountingEventTarget } from '../testing/countingEventTarget.ts'
import { watchActivity } from './activityWatcher.ts'

function setup() {
  const fake = createFakeScheduler()
  const target = new CountingEventTarget()
  let activityCalls = 0
  const unsubscribe = watchActivity({
    target,
    scheduler: fake.scheduler,
    throttleMs: 1_000,
    onActivity: () => activityCalls++,
  })
  return { fake, target, unsubscribe, activityCalls: () => activityCalls }
}

describe('watchActivity', () => {
  it('reacts to every activity event type', () => {
    for (const eventName of ACTIVITY_EVENTS) {
      const { target, activityCalls } = setup()
      target.dispatchEvent(new Event(eventName))
      assert.equal(activityCalls(), 1, eventName)
    }
  })

  it('reports a burst of events at most once per throttle window', () => {
    const { fake, target, activityCalls } = setup()
    for (let i = 0; i < 50; i++) target.dispatchEvent(new Event('mousemove'))
    assert.equal(activityCalls(), 1)
    fake.advanceBy(1_000)
    target.dispatchEvent(new Event('mousemove'))
    assert.equal(activityCalls(), 2)
  })

  it('unsubscribe removes every listener', () => {
    const { target, unsubscribe, activityCalls } = setup()
    assert.equal(target.listenerCount, ACTIVITY_EVENTS.length)
    unsubscribe()
    assert.equal(target.listenerCount, 0)
    target.dispatchEvent(new Event('keydown'))
    assert.equal(activityCalls(), 0)
  })
})
