import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createApiClient } from './apiClient.ts'
import { SessionExpiredError } from '../errors/sessionExpiredError.ts'
import { UnexpectedResponseError } from '../errors/unexpectedResponseError.ts'
import { createFakeFetch, delay, offlineFetch, type FakeRoute } from '../testing/fakeFetch.ts'

const ENTRY = {
  id: '6f1c2c0e-1b7d-4c41-9a51-3f3a5a2b9c10',
  iv: 'AAAAAAAAAAAAAAAA',
  ciphertext: 'AAAA',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

/**
 * Minimal stateful backend: login issues "token-1" and a refresh cookie;
 * each refresh (cookie required) issues the next token; logout revokes the
 * cookie; /entries accepts only the latest token.
 */
function createFakeBackend(overrides: Partial<Record<string, FakeRoute>> = {}) {
  let latest = 0
  let hasRefreshCookie = false
  const issue = () => {
    hasRefreshCookie = true
    return { status: 200, body: { accessToken: `token-${++latest}` } }
  }
  const isLatest = (auth: string | null) => auth === `Bearer token-${latest}`

  const routes: Record<string, FakeRoute> = {
    'POST /auth/prelogin': () => ({ status: 200, body: { kdfSalt: 'c2FsdA==', kdfIterations: 600000 } }),
    'POST /auth/login': issue,
    'POST /auth/register': () => ({ ...issue(), status: 201 }),
    'POST /auth/refresh': async () => {
      await delay(5)
      return hasRefreshCookie ? issue() : { status: 401 }
    },
    'POST /auth/logout': () => {
      hasRefreshCookie = false
      return { status: 204 }
    },
    'GET /entries': (r) =>
      isLatest(r.headers.get('authorization')) ? { status: 200, body: [ENTRY] } : { status: 401 },
    'POST /entries': (r) =>
      isLatest(r.headers.get('authorization')) ? { status: 201, body: ENTRY } : { status: 401 },
    ...overrides,
  }
  const fake = createFakeFetch((r) => {
    const route = routes[`${r.method} ${r.path}`] ?? routes[`${r.method} ${r.path.replace(/[^/]+$/, ':id')}`]
    return route ? route(r) : { status: 404 }
  })
  const api = createApiClient({ fetch: fake.fetch })
  return { api, fake, expireAllTokens: () => latest++ }
}

const login = (api: ReturnType<typeof createApiClient>) =>
  api.auth.login({ email: 'a@b.co', authKey: 'k' })

describe('createApiClient', () => {
  describe('auth', () => {
    it('prelogin returns the KDF params', async () => {
      const { api, fake } = createFakeBackend()
      assert.deepEqual(await api.auth.prelogin('a@b.co'), { kdfSalt: 'c2FsdA==', kdfIterations: 600000 })
      assert.deepEqual(fake.requests[0].body, { email: 'a@b.co' })
    })

    it('login stores the access token and uses it for /entries', async () => {
      const { api, fake } = createFakeBackend()
      await login(api)
      assert.deepEqual(await api.entries.list(), [ENTRY])
      assert.equal(fake.requests.at(-1)?.headers.get('authorization'), 'Bearer token-1')
    })

    it('never sends a Bearer token to /auth/*', async () => {
      const { api, fake } = createFakeBackend()
      await login(api)
      await api.auth.prelogin('a@b.co')
      await api.auth.logout()
      for (const r of fake.requests.filter((r) => r.path.startsWith('/auth/'))) {
        assert.equal(r.headers.get('authorization'), null, r.path)
      }
    })

    it('a 401 from login is an error, not a refresh trigger', async () => {
      const { api, fake } = createFakeBackend({ 'POST /auth/login': () => ({ status: 401 }) })
      await assert.rejects(login(api), { name: 'ApiError', status: 401 })
      assert.equal(fake.count('POST', '/auth/refresh'), 0)
    })

    it('rejects a malformed token response', async () => {
      const { api } = createFakeBackend({ 'POST /auth/login': () => ({ status: 200, body: { token: 'x' } }) })
      await assert.rejects(login(api), UnexpectedResponseError)
    })

    it('logout drops the token even when the network is down', async () => {
      const { api, fake } = createFakeBackend()
      await login(api)
      const offline = createApiClient({ fetch: offlineFetch })
      await offline.auth.logout() // must not throw
      await api.auth.logout()
      await assert.rejects(api.entries.list(), SessionExpiredError)
      assert.equal(fake.requests.at(-1)?.path, '/auth/refresh')
    })
  })

  describe('expired access token', () => {
    it('refreshes once and retries the request', async () => {
      const { api, fake, expireAllTokens } = createFakeBackend()
      await login(api)
      expireAllTokens()

      assert.deepEqual(await api.entries.list(), [ENTRY])
      assert.equal(fake.count('POST', '/auth/refresh'), 1)
      assert.equal(fake.count('GET', '/entries'), 2)
    })

    it('5 parallel requests → exactly one refresh', async () => {
      const { api, fake, expireAllTokens } = createFakeBackend()
      await login(api)
      expireAllTokens()

      const results = await Promise.all(Array.from({ length: 5 }, () => api.entries.list()))
      assert.equal(results.length, 5)
      assert.equal(fake.count('POST', '/auth/refresh'), 1)
    })

    it('failed refresh → 401 for every caller and one expiry notification', async () => {
      const { api, expireAllTokens } = createFakeBackend({ 'POST /auth/refresh': () => ({ status: 401 }) })
      let expired = 0
      api.onSessionExpired(() => expired++)
      await login(api)
      expireAllTokens()

      const results = await Promise.allSettled([api.entries.list(), api.entries.list()])
      for (const r of results) {
        assert.equal(r.status, 'rejected')
        assert.ok((r as PromiseRejectedResult).reason instanceof SessionExpiredError)
      }
      assert.equal(expired, 1)
    })

    it('retries only once: a 401 after refresh expires the session', async () => {
      const { api, fake } = createFakeBackend({ 'GET /entries': () => ({ status: 401 }) })
      let expired = 0
      api.onSessionExpired(() => expired++)
      await login(api)

      await assert.rejects(api.entries.list(), SessionExpiredError)
      assert.equal(fake.count('GET', '/entries'), 2)
      assert.equal(fake.count('POST', '/auth/refresh'), 1)
      assert.equal(expired, 1)
    })

    it('non-401 errors pass through without a refresh', async () => {
      const { api, fake } = createFakeBackend({ 'GET /entries': () => ({ status: 429 }) })
      await login(api)
      await assert.rejects(api.entries.list(), { name: 'ApiError', status: 429 })
      assert.equal(fake.count('POST', '/auth/refresh'), 0)
    })

    it('onSessionExpired returns an unsubscribe function', async () => {
      const { api, expireAllTokens } = createFakeBackend({ 'POST /auth/refresh': () => ({ status: 401 }) })
      let calls = 0
      const unsubscribe = api.onSessionExpired(() => calls++)
      unsubscribe()
      await login(api)
      expireAllTokens()
      await assert.rejects(api.entries.list())
      assert.equal(calls, 0)
    })
  })

  describe('account.changePassword', () => {
    const request = {
      currentAuthKey: 'current',
      newAuthKey: 'new',
      newKdfSalt: 'c2FsdA==',
      newKdfIterations: 600000,
      entries: [{ id: ENTRY.id, iv: ENTRY.iv, ciphertext: 'BBBB' }],
    }

    it('sends the request with the access token and continues with the token it returns', async () => {
      let latestToken = ''
      const { api, fake } = createFakeBackend({
        'POST /account/password': (r) => {
          if (r.headers.get('authorization') !== 'Bearer token-1') return { status: 401 }
          latestToken = 'token-after-change'
          return { status: 200, body: { accessToken: latestToken } }
        },
        'GET /entries': (r) =>
          r.headers.get('authorization') === `Bearer ${latestToken}`
            ? { status: 200, body: [] }
            : { status: 401 },
      })
      await login(api)
      await api.account.changePassword(request)
      assert.deepEqual(fake.requests.at(-1)?.body, request)
      assert.deepEqual(await api.entries.list(), [])
    })

    it('an expired access token is refreshed and the change retried, like any protected call', async () => {
      const { api, fake, expireAllTokens } = createFakeBackend({
        'POST /account/password': (r) =>
          // expireAllTokens() skips token-2, so the refresh issues token-3.
          r.headers.get('authorization') === 'Bearer token-3'
            ? { status: 200, body: { accessToken: 'token-after-change' } }
            : { status: 401 },
      })
      await login(api)
      expireAllTokens()
      await api.account.changePassword(request)
      assert.deepEqual(
        fake.requests.map((r) => `${r.method} ${r.path}`).slice(-3),
        ['POST /account/password', 'POST /auth/refresh', 'POST /account/password'],
      )
    })

    it('a 403 (wrong current password) is an error, not a refresh trigger', async () => {
      const { api, fake } = createFakeBackend({ 'POST /account/password': () => ({ status: 403 }) })
      await login(api)
      await assert.rejects(api.account.changePassword(request), { name: 'ApiError', status: 403 })
      assert.equal(fake.requests.filter((r) => r.path === '/auth/refresh').length, 0)
    })
  })

  describe('entries', () => {
    it('create sends the encrypted payload and validates the response', async () => {
      const { api, fake } = createFakeBackend()
      await login(api)
      const payload = { iv: ENTRY.iv, ciphertext: ENTRY.ciphertext }
      assert.deepEqual(await api.entries.create(payload), ENTRY)
      assert.deepEqual(fake.requests.at(-1)?.body, payload)
    })

    it('update / remove target /entries/:id', async () => {
      const ok: FakeRoute = (r) => (r.method === 'DELETE' ? { status: 204 } : { status: 200, body: ENTRY })
      const { api, fake } = createFakeBackend({ 'PATCH /entries/:id': ok, 'DELETE /entries/:id': ok })
      await login(api)
      await api.entries.update(ENTRY.id, { iv: ENTRY.iv, ciphertext: 'BBBB' })
      await api.entries.remove(ENTRY.id)
      assert.deepEqual(
        fake.requests.slice(-2).map((r) => `${r.method} ${r.path}`),
        [`PATCH /entries/${ENTRY.id}`, `DELETE /entries/${ENTRY.id}`],
      )
    })

    it('importBatch posts the batch to /entries/import and validates the created records', async () => {
      const { api, fake } = createFakeBackend({
        'POST /entries/import': () => ({ status: 201, body: [ENTRY, ENTRY] }),
      })
      await login(api)
      const payload = { iv: ENTRY.iv, ciphertext: ENTRY.ciphertext }
      assert.deepEqual(await api.entries.importBatch([payload, payload]), [ENTRY, ENTRY])
      assert.deepEqual(fake.requests.at(-1)?.body, { entries: [payload, payload] })
    })

    it('rejects entries of the wrong shape', async () => {
      const { api } = createFakeBackend({ 'GET /entries': () => ({ status: 200, body: [{ id: 1 }] }) })
      await login(api)
      await assert.rejects(api.entries.list(), UnexpectedResponseError)
    })
  })
})
