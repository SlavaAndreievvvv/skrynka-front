import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ApiError } from '../errors/api-error.ts'
import { NetworkError } from '../errors/network-error.ts'
import { UnexpectedResponseError } from '../errors/unexpected-response-error.ts'
import { createHttpClient } from './http-client.ts'
import { createFakeFetch, offlineFetch, TEST_BASE_URL } from '../testing/fake-fetch.ts'

describe('createHttpClient', () => {
  it('sends JSON to base URL + path with safe fetch options', async () => {
    const fake = createFakeFetch(() => ({ status: 200, body: { ok: true } }))
    const send = createHttpClient(fake.fetch, TEST_BASE_URL)

    assert.deepEqual(await send({ method: 'POST', path: '/x', body: { a: 1 } }), { ok: true })
    const [request] = fake.requests
    assert.equal(request.method, 'POST')
    assert.equal(request.path, '/x')
    assert.deepEqual(request.body, { a: 1 })
    assert.equal(request.headers.get('content-type'), 'application/json')
    assert.equal(request.headers.get('accept'), 'application/json')
    assert.equal(request.init.credentials, 'same-origin')
    assert.equal(request.init.cache, 'no-store')
  })

  it('adds Authorization only when a token is given; no Content-Type without body', async () => {
    const fake = createFakeFetch(() => ({ status: 200, body: [] }))
    const send = createHttpClient(fake.fetch, TEST_BASE_URL)
    await send({ method: 'GET', path: '/a' })
    await send({ method: 'GET', path: '/b', accessToken: 'tkn' })

    assert.equal(fake.requests[0].headers.get('authorization'), null)
    assert.equal(fake.requests[0].headers.get('content-type'), null)
    assert.equal(fake.requests[1].headers.get('authorization'), 'Bearer tkn')
  })

  it('resolves 204 to undefined', async () => {
    const send = createHttpClient(createFakeFetch(() => ({ status: 204 })).fetch, TEST_BASE_URL)
    assert.equal(await send({ method: 'DELETE', path: '/x' }), undefined)
  })

  it('non-2xx → ApiError with status and path', async () => {
    const send = createHttpClient(createFakeFetch(() => ({ status: 409, body: {} })).fetch, TEST_BASE_URL)
    await assert.rejects(send({ method: 'POST', path: '/x' }), (error: unknown) => {
      assert.ok(error instanceof ApiError)
      assert.equal(error.status, 409)
      assert.equal(error.path, '/x')
      return true
    })
  })

  it('no response → NetworkError with the original cause', async () => {
    const send = createHttpClient(offlineFetch, TEST_BASE_URL)
    await assert.rejects(send({ method: 'GET', path: '/x' }), (error: unknown) => {
      assert.ok(error instanceof NetworkError)
      assert.ok(error.cause instanceof TypeError)
      return true
    })
  })

  it('AbortError passes through untouched', async () => {
    const abort = new DOMException('aborted', 'AbortError')
    const send = createHttpClient(async () => Promise.reject(abort), TEST_BASE_URL)
    await assert.rejects(send({ method: 'GET', path: '/x' }), (error: unknown) => error === abort)
  })

  it('unreadable body → UnexpectedResponseError', async () => {
    const send = createHttpClient(async () => new Response('not json', { status: 200 }), TEST_BASE_URL)
    await assert.rejects(send({ method: 'GET', path: '/x' }), UnexpectedResponseError)
  })
})
