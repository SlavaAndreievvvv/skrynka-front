import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { EMPTY_FILTER, filterEntries, getUsedLabels, sortEntriesByName } from './entryFilters.ts'
import type { VaultEntry } from './vaultEntry.ts'

function buildEntry(name: string, overrides: Partial<VaultEntry> = {}): VaultEntry {
  return {
    id: name,
    name,
    label: 'password',
    value: `secret-of-${name}`,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

const vaultEntries = [
  buildEntry('Gmail', { note: 'Особиста пошта' }),
  buildEntry('GitHub', { label: 'token', username: 'octo-cat', url: 'https://github.com/login' }),
  buildEntry('Сервер', { label: 'ssh-key', value: 'ssh-ed25519 AAAA' }),
]

const namesOf = (entries: VaultEntry[]) => entries.map((entry) => entry.name)

describe('filterEntries', () => {
  it('returns everything for the empty filter', () => {
    assert.deepEqual(filterEntries(vaultEntries, EMPTY_FILTER), vaultEntries)
  })

  it('searches name, label and note — case-insensitively, also in Cyrillic', () => {
    assert.deepEqual(namesOf(filterEntries(vaultEntries, { query: 'git', label: null })), ['GitHub'])
    assert.deepEqual(namesOf(filterEntries(vaultEntries, { query: 'TOKEN', label: null })), ['GitHub'])
    assert.deepEqual(namesOf(filterEntries(vaultEntries, { query: 'пошта', label: null })), ['Gmail'])
    assert.deepEqual(namesOf(filterEntries(vaultEntries, { query: '  СЕРВ ', label: null })), ['Сервер'])
  })

  it('searches username and website too', () => {
    assert.deepEqual(namesOf(filterEntries(vaultEntries, { query: 'octo', label: null })), ['GitHub'])
    assert.deepEqual(namesOf(filterEntries(vaultEntries, { query: 'github.com', label: null })), ['GitHub'])
  })

  it('searches custom field names and non-secret values, never secret values', () => {
    const card = buildEntry('Картка', {
      label: 'card',
      fields: [
        { name: 'Власник', value: 'IVAN PETRENKO', isSecret: false },
        { name: 'CVV', value: '987', isSecret: true },
      ],
    })
    assert.deepEqual(namesOf(filterEntries([card], { query: 'petrenko', label: null })), ['Картка'])
    assert.deepEqual(namesOf(filterEntries([card], { query: 'cvv', label: null })), ['Картка'])
    assert.deepEqual(filterEntries([card], { query: '987', label: null }), [])
  })

  it('never matches on a password typed into the website', () => {
    const router = buildEntry('Роутер', { url: 'http://admin:S3cret@192.168.0.1' })
    assert.deepEqual(filterEntries([router], { query: 's3c', label: null }), [])
    assert.deepEqual(namesOf(filterEntries([router], { query: '192.168', label: null })), ['Роутер'])
  })

  it('never matches on the secret value', () => {
    assert.deepEqual(filterEntries(vaultEntries, { query: 'secret-of', label: null }), [])
    assert.deepEqual(filterEntries(vaultEntries, { query: 'ed25519', label: null }), [])
  })

  it('combines the label filter with the text query', () => {
    assert.deepEqual(namesOf(filterEntries(vaultEntries, { query: '', label: 'password' })), ['Gmail'])
    assert.deepEqual(filterEntries(vaultEntries, { query: 'git', label: 'password' }), [])
  })
})

describe('getUsedLabels', () => {
  it('returns distinct labels, sorted', () => {
    assert.deepEqual(getUsedLabels([...vaultEntries, buildEntry('Bank')]), ['password', 'ssh-key', 'token'])
  })
})

describe('sortEntriesByName', () => {
  it('uses Ukrainian collation (Cyrillic before Latin), ignores case, older first on ties, no mutation', () => {
    const unsorted = [
      buildEntry('банк'),
      buildEntry('Amazon'),
      buildEntry('Банк', { id: 'older', createdAt: '2025-01-01T00:00:00.000Z' }),
      buildEntry('Авто'),
    ]
    const sorted = sortEntriesByName(unsorted)
    assert.deepEqual(sorted.map((entry) => entry.id), ['Авто', 'older', 'банк', 'Amazon'])
    assert.equal(unsorted[0].name, 'банк')
  })
})
