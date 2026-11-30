import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { VaultEntry } from '#core/vault/index.ts'
import type { VaultState } from '../entities/vaultTypes.ts'
import {
  INITIAL_VAULT_STATE,
  selectUsedLabels,
  selectVisibleEntries,
  vaultReducer,
} from './vaultReducer.ts'

function buildEntry(id: string, name: string, label: string): VaultEntry {
  return { id, name, label, fields: [{ name: 'Значення', value: `value-${id}` }], createdAt: `2026-11-0${id}T00:00:00.000Z`, updatedAt: '' }
}

const mail = buildEntry('1', 'Пошта', 'password')
const github = buildEntry('2', 'GitHub', 'token')
const bank = buildEntry('3', 'Банк', 'pin')

function buildReadyState(entries: VaultEntry[]): VaultState {
  return vaultReducer(INITIAL_VAULT_STATE, {
    type: 'loadSucceeded',
    result: { entries, unreadableCount: 0 },
  })
}

describe('vaultReducer', () => {
  it('starts loading with no entries', () => {
    assert.equal(INITIAL_VAULT_STATE.loadStatus, 'loading')
    assert.deepEqual(INITIAL_VAULT_STATE.entries, [])
  })

  it('a successful load stores entries and the unreadable count', () => {
    const state = vaultReducer(INITIAL_VAULT_STATE, {
      type: 'loadSucceeded',
      result: { entries: [mail], unreadableCount: 2 },
    })
    assert.equal(state.loadStatus, 'ready')
    assert.deepEqual(state.entries, [mail])
    assert.equal(state.unreadableCount, 2)
  })

  it('a failed load keeps the error; a retry clears it and keeps the old entries', () => {
    const failure = new Error('offline')
    const failed = vaultReducer(buildReadyState([mail]), { type: 'loadFailed', error: failure })
    assert.equal(failed.loadStatus, 'failed')
    assert.equal(failed.loadError, failure)

    const retrying = vaultReducer(failed, { type: 'loadStarted' })
    assert.equal(retrying.loadStatus, 'loading')
    assert.equal(retrying.loadError, null)
    assert.deepEqual(retrying.entries, [mail])
  })

  it('a reload drops a label filter whose label is gone, and keeps one still in use', () => {
    const filtered = vaultReducer(buildReadyState([mail, github]), {
      type: 'filterChanged',
      filter: { query: 'git', label: 'token' },
    })
    const reloadedWithLabel = vaultReducer(filtered, {
      type: 'loadSucceeded',
      result: { entries: [github], unreadableCount: 0 },
    })
    assert.deepEqual(reloadedWithLabel.filter, { query: 'git', label: 'token' })

    const reloadedWithoutLabel = vaultReducer(filtered, {
      type: 'loadSucceeded',
      result: { entries: [mail], unreadableCount: 0 },
    })
    assert.deepEqual(reloadedWithoutLabel.filter, { query: 'git', label: null })
  })
})

describe('vaultReducer: changes made on this screen', () => {
  it('a created entry is added to the list', () => {
    const state = vaultReducer(buildReadyState([mail]), { type: 'entryCreated', entry: github })
    assert.deepEqual(state.entries, [mail, github])
  })

  it('an updated entry replaces the old one in place', () => {
    const renamed = { ...mail, name: 'Пошта (робоча)' }
    const state = vaultReducer(buildReadyState([mail, github]), { type: 'entryUpdated', entry: renamed })
    assert.deepEqual(state.entries, [renamed, github])
  })

  it('a removed entry leaves the list; removing an unknown id changes nothing', () => {
    const state = vaultReducer(buildReadyState([mail, github]), { type: 'entryRemoved', id: '1' })
    assert.deepEqual(state.entries, [github])
    const unchanged = vaultReducer(state, { type: 'entryRemoved', id: 'missing' })
    assert.deepEqual(unchanged.entries, [github])
  })

  it('removing or relabelling the last entry of a label drops that label filter', () => {
    const filtered = vaultReducer(buildReadyState([mail, bank]), {
      type: 'filterChanged',
      filter: { query: '', label: 'pin' },
    })
    const removed = vaultReducer(filtered, { type: 'entryRemoved', id: bank.id })
    assert.equal(removed.filter.label, null)

    const relabelled = vaultReducer(filtered, { type: 'entryUpdated', entry: { ...bank, label: 'password' } })
    assert.equal(relabelled.filter.label, null)
  })
})

describe('vault selectors', () => {
  it('visible entries are filtered and sorted by name (Cyrillic first)', () => {
    const state = buildReadyState([mail, github, bank])
    assert.deepEqual(selectVisibleEntries(state).map((entry) => entry.name), ['Банк', 'Пошта', 'GitHub'])

    const searched = vaultReducer(state, { type: 'filterChanged', filter: { query: 'пош', label: null } })
    assert.deepEqual(selectVisibleEntries(searched), [mail])

    const byLabel = vaultReducer(state, { type: 'filterChanged', filter: { query: '', label: 'pin' } })
    assert.deepEqual(selectVisibleEntries(byLabel), [bank])
  })

  it('used labels are the distinct labels of the entries', () => {
    assert.deepEqual(selectUsedLabels(buildReadyState([mail, github, bank])), ['password', 'pin', 'token'])
  })
})
