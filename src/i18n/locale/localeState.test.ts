import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { getLocale, isLocaleLocked, setLocale, subscribeToLocale, withLocaleLocked } from './localeState.ts'

describe('locale state', () => {
  afterEach(() => setLocale('uk'))

  it('starts in Ukrainian until the app picks a language', () => {
    assert.equal(getLocale(), 'uk')
  })

  it('notifies subscribers once per actual change', () => {
    let notifications = 0
    const unsubscribe = subscribeToLocale(() => {
      notifications += 1
    })
    setLocale('en')
    setLocale('en')
    assert.equal(getLocale(), 'en')
    assert.equal(notifications, 1)
    unsubscribe()
  })

  it('stops notifying after unsubscribe', () => {
    let notifications = 0
    const unsubscribe = subscribeToLocale(() => {
      notifications += 1
    })
    unsubscribe()
    setLocale('en')
    assert.equal(notifications, 0)
  })

  it('keeps the language while an operation runs, and frees it afterwards', async () => {
    let releaseOperation = () => {}
    const operation = withLocaleLocked(() => new Promise<string>((resolve) => {
      releaseOperation = () => resolve('done')
    }))
    assert.equal(isLocaleLocked(), true)
    setLocale('en')
    assert.equal(getLocale(), 'uk')
    releaseOperation()
    assert.equal(await operation, 'done')
    assert.equal(isLocaleLocked(), false)
    setLocale('en')
    assert.equal(getLocale(), 'en')
  })

  it('frees the language when the operation fails, and counts nested operations', async () => {
    await assert.rejects(withLocaleLocked(() => Promise.reject(new Error('boom'))), /boom/)
    assert.equal(isLocaleLocked(), false)
    await withLocaleLocked(async () => {
      await withLocaleLocked(async () => undefined)
      assert.equal(isLocaleLocked(), true)
    })
    assert.equal(isLocaleLocked(), false)
  })

  it('tells subscribers when the lock starts and ends (the switcher greys out)', async () => {
    let notifications = 0
    const unsubscribe = subscribeToLocale(() => {
      notifications += 1
    })
    await withLocaleLocked(async () => undefined)
    assert.equal(notifications, 2)
    unsubscribe()
  })
})
