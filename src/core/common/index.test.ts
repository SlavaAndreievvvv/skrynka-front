import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as common from './index.ts'

describe('core/common public API', () => {
  it('exposes the JSON readers, the browser scheduler and storage only', () => {
    assert.deepEqual(Object.keys(common).sort(), [
      'browserScheduler',
      'getBrowserStorage',
      'isJsonObject',
      'readJsonObject',
      'readOptionalString',
      'readRequiredNumber',
      'readRequiredString',
    ])
  })
})
