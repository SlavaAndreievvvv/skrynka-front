import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ApiError, hasStatus } from './api-error.ts'
import { HTTP_STATUS } from './http-status.ts'
import { isAbortError, NetworkError } from './network-error.ts'
import { SessionExpiredError } from './session-expired-error.ts'
import { UnexpectedResponseError } from './unexpected-response-error.ts'

describe('api errors', () => {
  it('ApiError carries status and path only', () => {
    const error = new ApiError(409, '/auth/register')
    assert.equal(error.name, 'ApiError')
    assert.equal(error.status, 409)
    assert.equal(error.path, '/auth/register')
    assert.ok(error instanceof Error)
  })

  it('hasStatus narrows by status', () => {
    const error: unknown = new ApiError(429, '/auth/login')
    assert.equal(hasStatus(error, HTTP_STATUS.TOO_MANY_REQUESTS), true)
    assert.equal(hasStatus(error, HTTP_STATUS.CONFLICT), false)
    assert.equal(hasStatus(new Error('x'), 429), false)
  })

  it('SessionExpiredError and UnexpectedResponseError are ApiErrors with their own names', () => {
    const expired = new SessionExpiredError('/entries')
    assert.ok(expired instanceof ApiError)
    assert.equal(expired.name, 'SessionExpiredError')
    assert.equal(expired.status, 401)

    const unexpected = new UnexpectedResponseError(200, '/entries')
    assert.ok(unexpected instanceof ApiError)
    assert.equal(unexpected.name, 'UnexpectedResponseError')
  })

  it('NetworkError is NOT an ApiError and keeps the cause', () => {
    const cause = new TypeError('Failed to fetch')
    const error = new NetworkError('/entries', { cause })
    assert.equal(error instanceof ApiError, false)
    assert.equal(error.name, 'NetworkError')
    assert.equal(error.cause, cause)
  })

  it('isAbortError recognises only DOMException AbortError', () => {
    assert.equal(isAbortError(new DOMException('aborted', 'AbortError')), true)
    assert.equal(isAbortError(new DOMException('x', 'TimeoutError')), false)
    assert.equal(isAbortError(new Error('AbortError')), false)
  })
})
