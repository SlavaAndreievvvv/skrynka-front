import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as vault from './index.ts'

describe('core/vault public API', () => {
  it('exposes the service, pure helpers and domain errors only', () => {
    assert.deepEqual(Object.keys(vault).sort(), [
      'BackupPasswordError',
      'CUSTOM_FIELD_LIMITS',
      'EMPTY_FILTER',
      'ENTRY_FIELD_LIMITS',
      'EntryNotFoundError',
      'EntryTooLargeError',
      'InvalidBackupError',
      'InvalidEntryError',
      'MAX_BACKUP_BYTES',
      'SUGGESTED_LABELS',
      'StaleImportError',
      'TooManyRequestsError',
      'buildBackupFileName',
      'buildEntryLink',
      'buildEnvFile',
      'createVault',
      'filterEntries',
      'findCustomFieldProblems',
      'findEntryProblems',
      'getBuiltInFields',
      'getEntryTemplate',
      'getUsedLabels',
      'maskCardNumber',
      'maskUrlPassword',
      'parseBackup',
      'parseEnvFile',
      'serializeBackup',
      'sortEntriesByName',
      'validateEntryData',
    ])
  })
})
