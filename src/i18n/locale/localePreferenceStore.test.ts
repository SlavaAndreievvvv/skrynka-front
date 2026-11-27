import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { KeyValueStorage } from '#core/common/index.ts'
import { createLocalePreferenceStore, LOCALE_STORAGE_KEY } from './localePreferenceStore.ts'

function createMemoryStorage(): KeyValueStorage & { items: Map<string, string> } {
  const items = new Map<string, string>()
  return {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => {
      items.set(key, value)
    },
  }
}

const brokenStorage: KeyValueStorage = {
  getItem: () => {
    throw new DOMException('denied', 'SecurityError')
  },
  setItem: () => {
    throw new DOMException('full', 'QuotaExceededError')
  },
}

describe('createLocalePreferenceStore', () => {
  it('remembers the chosen language under its own key only', () => {
    const storage = createMemoryStorage()
    const store = createLocalePreferenceStore(storage)
    assert.equal(store.read(), null)
    store.save('en')
    assert.equal(store.read(), 'en')
    assert.deepEqual([...storage.items.keys()], [LOCALE_STORAGE_KEY])
  })

  it('ignores a stored value that is not a language we have', () => {
    const storage = createMemoryStorage()
    storage.items.set(LOCALE_STORAGE_KEY, '<script>')
    assert.equal(createLocalePreferenceStore(storage).read(), null)
  })

  it('works without storage and survives a blocked one', () => {
    for (const storage of [null, brokenStorage]) {
      const store = createLocalePreferenceStore(storage)
      assert.doesNotThrow(() => store.save('en'))
      assert.equal(store.read(), null)
    }
  })
})
