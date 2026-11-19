import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as i18n from './index.ts'

describe('i18n public API', () => {
  it('exposes the dictionary and the formatters only', () => {
    assert.deepEqual(Object.keys(i18n).sort(), [
      'formatDate',
      'formatEntryCount',
      'formatInteger',
      'getEntryProblemMessage',
      'getErrorMessage',
      'getFormProblemMessage',
      'uk',
    ])
  })
})
