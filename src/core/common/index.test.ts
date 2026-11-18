import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as common from './index.ts'

describe('core/common public API', () => {
  it('exposes the JSON readers only', () => {
    assert.deepEqual(Object.keys(common).sort(), [
      'isJsonObject',
      'readJsonObject',
      'readOptionalString',
      'readRequiredNumber',
      'readRequiredString',
    ])
  })
})
