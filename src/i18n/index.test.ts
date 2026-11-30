import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as i18n from './index.ts'

describe('i18n public API', () => {
  it('exposes the formatters, the current dictionary and the language state only', () => {
    assert.deepEqual(Object.keys(i18n).sort(), [
      'LOCALES',
      'LOCALE_NAMES',
      'createLocalePreferenceStore',
      'formatDate',
      'formatEntryCount',
      'formatInteger',
      'getCustomFieldProblemMessage',
      'getEntryProblemMessage',
      'getErrorMessage',
      'getFormProblemMessage',
      'getLocale',
      'getMessages',
      'isLocaleLocked',
      'pickLocale',
      'setLocale',
      'subscribeToLocale',
      'withLocaleLocked',
    ])
  })
})
