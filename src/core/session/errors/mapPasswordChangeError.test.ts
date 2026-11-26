import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ApiError, NetworkError, SessionExpiredError } from '#core/api/index.ts'
import { TooManyAttemptsError } from './authErrors.ts'
import { mapPasswordChangeError } from './mapPasswordChangeError.ts'
import { InvalidCurrentPasswordError, VaultChangedError, VaultTooLargeError } from './passwordChangeErrors.ts'

const PATH = '/account/password'

describe('mapPasswordChangeError', () => {
  it('maps 403 / 409 / 413 / 429 to domain errors and keeps the ApiError as cause', () => {
    const cases = [
      [403, InvalidCurrentPasswordError],
      [409, VaultChangedError],
      [413, VaultTooLargeError],
      [429, TooManyAttemptsError],
    ] as const
    for (const [status, ErrorClass] of cases) {
      const apiError = new ApiError(status, PATH)
      const mapped = mapPasswordChangeError(apiError)
      assert.ok(mapped instanceof ErrorClass, String(status))
      assert.equal((mapped as Error).cause, apiError)
    }
  })

  it('passes other errors through unchanged (an expired session stays a SessionExpiredError)', () => {
    const passthrough = [new SessionExpiredError(PATH), new ApiError(500, PATH), new NetworkError(PATH), 'a string']
    for (const error of passthrough) assert.equal(mapPasswordChangeError(error), error)
  })
})
