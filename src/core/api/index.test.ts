import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as api from './index.ts'

describe('core/api public API', () => {
  it('exposes the client, error classes and statuses (token handling stays private)', () => {
    assert.deepEqual(Object.keys(api).sort(), [
      'ApiError',
      'HTTP_STATUS',
      'NetworkError',
      'SessionExpiredError',
      'UnexpectedResponseError',
      'createApiClient',
      'hasStatus',
    ])
  })
})
