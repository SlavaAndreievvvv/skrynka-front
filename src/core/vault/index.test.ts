import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as vault from './index.ts'

describe('core/vault public API', () => {
  it('exposes the service, pure helpers and domain errors only', () => {
    assert.deepEqual(Object.keys(vault).sort(), [
      'EMPTY_FILTER',
      'ENTRY_FIELD_LIMITS',
      'EntryNotFoundError',
      'EntryTooLargeError',
      'InvalidEntryError',
      'SUGGESTED_LABELS',
      'TooManyRequestsError',
      'buildBackupFileName',
      'createVault',
      'filterEntries',
      'findEntryProblems',
      'getUsedLabels',
      'serializeBackup',
      'sortEntriesByName',
      'validateEntryData',
    ])
  })
})
