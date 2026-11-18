import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createLastEmailStore, LAST_EMAIL_STORAGE_KEY, type EmailStorage } from './last-email-store.ts'

function createMemoryStorage(): EmailStorage & { items: Map<string, string> } {
  const items = new Map<string, string>()
  return {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => {
      items.set(key, value)
    },
  }
}

const brokenStorage: EmailStorage = {
  getItem: () => {
    throw new DOMException('denied', 'SecurityError')
  },
  setItem: () => {
    throw new DOMException('full', 'QuotaExceededError')
  },
}

describe('createLastEmailStore', () => {
  it('saves the normalized email under its own key — and nothing else', () => {
    const storage = createMemoryStorage()
    createLastEmailStore(storage).save('  User@Example.com ')
    assert.deepEqual([...storage.items], [[LAST_EMAIL_STORAGE_KEY, 'user@example.com']])
  })

  it('reads back what was saved; empty when nothing is stored', () => {
    const storage = createMemoryStorage()
    const store = createLastEmailStore(storage)
    assert.equal(store.read(), '')
    store.save('user@example.com')
    assert.equal(createLastEmailStore(storage).read(), 'user@example.com')
  })

  it('ignores garbage in storage and never saves a malformed email', () => {
    const storage = createMemoryStorage()
    storage.items.set(LAST_EMAIL_STORAGE_KEY, '<script>')
    const store = createLastEmailStore(storage)
    assert.equal(store.read(), '')
    store.save('not-an-email')
    assert.equal(storage.items.get(LAST_EMAIL_STORAGE_KEY), '<script>')
  })

  it('works (as a no-op) when storage is missing or throws', () => {
    for (const storage of [null, brokenStorage]) {
      const store = createLastEmailStore(storage)
      assert.doesNotThrow(() => store.save('user@example.com'))
      assert.equal(store.read(), '')
    }
  })
})
