import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ApiError, NetworkError } from '../../api/index.ts'
import { AccountExistsError, InvalidCredentialsError, TooManyAttemptsError } from './auth-errors.ts'
import { mapAuthError } from './map-auth-error.ts'

describe('mapAuthError', () => {
  it('maps auth statuses to domain errors and keeps the ApiError as cause', () => {
    const cases = [
      [401, InvalidCredentialsError],
      [409, AccountExistsError],
      [429, TooManyAttemptsError],
    ] as const
    for (const [status, ErrorClass] of cases) {
      const apiError = new ApiError(status, '/auth/login')
      const mapped = mapAuthError(apiError)
      assert.ok(mapped instanceof ErrorClass, String(status))
      assert.equal((mapped as Error).cause, apiError)
    }
  })

  it('passes other ApiErrors and non-API errors through unchanged', () => {
    const passthrough = [
      new ApiError(500, '/auth/login'),
      new NetworkError('/auth/login'),
      new RangeError('Unsupported KDF iteration count'),
      'a string',
    ]
    for (const error of passthrough) assert.equal(mapAuthError(error), error)
  })
})
