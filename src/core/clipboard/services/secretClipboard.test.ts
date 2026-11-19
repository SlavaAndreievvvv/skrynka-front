import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createFakeScheduler } from '#core/common/testing/fakeScheduler.ts'
import { CLIPBOARD_CLEAR_MS } from '../entities/clipboardConfig.ts'
import { createFakeClipboard } from '../testing/fakeClipboard.ts'
import { createSecretClipboard } from './secretClipboard.ts'

function setup() {
  const fakeClipboard = createFakeClipboard()
  const clock = createFakeScheduler()
  const secretClipboard = createSecretClipboard({ clipboard: fakeClipboard, scheduler: clock.scheduler })
  return { fakeClipboard, clock, secretClipboard }
}

/** Lets the async clear() that a timer started finish its write. */
const flushMicrotasks = () => new Promise((resolve) => setImmediate(resolve))

describe('createSecretClipboard', () => {
  it('copies the secret and wipes it after 30 seconds', async () => {
    const { fakeClipboard, clock, secretClipboard } = setup()
    await secretClipboard.copy('s3cr3t')
    assert.equal(fakeClipboard.text, 's3cr3t')

    clock.advanceBy(CLIPBOARD_CLEAR_MS - 1)
    await flushMicrotasks()
    assert.equal(fakeClipboard.text, 's3cr3t')

    clock.advanceBy(1)
    await flushMicrotasks()
    assert.equal(fakeClipboard.text, '')
    assert.equal(clock.countPendingTimers(), 0)
  })

  it('a second copy restarts the timer, so the newer secret gets its full 30 seconds', async () => {
    const { fakeClipboard, clock, secretClipboard } = setup()
    await secretClipboard.copy('first')
    clock.advanceBy(CLIPBOARD_CLEAR_MS - 1000)
    await secretClipboard.copy('second')

    clock.advanceBy(CLIPBOARD_CLEAR_MS - 1)
    await flushMicrotasks()
    assert.equal(fakeClipboard.text, 'second')
    assert.equal(clock.countPendingTimers(), 1)

    clock.advanceBy(1)
    await flushMicrotasks()
    assert.equal(fakeClipboard.text, '')
  })

  it('clear() wipes a copied secret at once and cancels the timer', async () => {
    const { fakeClipboard, clock, secretClipboard } = setup()
    await secretClipboard.copy('s3cr3t')
    await secretClipboard.clear()
    assert.equal(fakeClipboard.text, '')
    assert.equal(clock.countPendingTimers(), 0)
  })

  it('clear() leaves the clipboard alone when we copied nothing', async () => {
    const { fakeClipboard, secretClipboard } = setup()
    fakeClipboard.text = 'copied by the user elsewhere'
    await secretClipboard.clear()
    assert.equal(fakeClipboard.text, 'copied by the user elsewhere')
    assert.equal(fakeClipboard.countWrites(), 0)
  })

  it('a refused copy rejects and schedules nothing', async () => {
    const { fakeClipboard, clock, secretClipboard } = setup()
    fakeClipboard.shouldRefuse = true
    await assert.rejects(secretClipboard.copy('s3cr3t'), { name: 'NotAllowedError' })
    assert.equal(clock.countPendingTimers(), 0)
  })

  it('clear() never rejects, even when the browser refuses the wipe', async () => {
    const { fakeClipboard, secretClipboard } = setup()
    await secretClipboard.copy('s3cr3t')
    fakeClipboard.shouldRefuse = true
    await secretClipboard.clear()
    assert.equal(fakeClipboard.text, 's3cr3t')
  })
})
