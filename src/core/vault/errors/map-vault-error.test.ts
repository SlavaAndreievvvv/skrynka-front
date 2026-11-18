import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ApiError, NetworkError, SessionExpiredError } from '../../api/index.ts'
import { mapVaultError } from './map-vault-error.ts'
import { EntryNotFoundError, TooManyRequestsError } from './vault-errors.ts'

describe('mapVaultError', () => {
  it('maps 404 and 429 to domain errors and keeps the ApiError as cause', () => {
    const cases = [
      [404, EntryNotFoundError],
      [429, TooManyRequestsError],
    ] as const
    for (const [status, ErrorClass] of cases) {
      const apiError = new ApiError(status, '/entries/x')
      const mapped = mapVaultError(apiError)
      assert.ok(mapped instanceof ErrorClass, String(status))
      assert.equal((mapped as Error).cause, apiError)
    }
  })

  it('passes everything else through unchanged', () => {
    for (const error of [
      new SessionExpiredError('/entries'),
      new ApiError(500, '/entries'),
      new NetworkError('/entries'),
      new RangeError('x'),
    ]) {
      assert.equal(mapVaultError(error), error)
    }
  })
})
