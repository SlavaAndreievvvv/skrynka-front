import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import { getLocale, setLocale, subscribeToLocale } from './localeState.ts'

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
})
