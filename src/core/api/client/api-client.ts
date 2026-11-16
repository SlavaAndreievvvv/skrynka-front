import {
  API_BASE_URL,
  type EntryPayload,
  type EntryRecord,
  type KdfParamsResponse,
  type LoginRequest,
  type RegisterRequest,
} from '../contract.ts'
import { hasStatus } from '../errors/api-error.ts'
import { HTTP_STATUS } from '../errors/http-status.ts'
import { SessionExpiredError } from '../errors/session-expired-error.ts'
import { createHttp, type FetchFn, type HttpRequest } from '../http/http.ts'
import {
  parseAccessToken,
  parseEntries,
  parseEntry,
  parseKdfParams,
} from '../http/response-guards.ts'
import { createTokenManager } from '../tokens/token-manager.ts'

export interface ApiClient {
  auth: {
    prelogin(email: string): Promise<KdfParamsResponse>
    register(request: RegisterRequest): Promise<void>
    login(request: LoginRequest): Promise<void>
    /** Never fails: the token is dropped locally even if the request does. */
    logout(): Promise<void>
  }
  /** On an unrecoverable 401 these throw SessionExpiredError (after notifying listeners). */
  entries: {
    list(): Promise<EntryRecord[]>
    create(payload: EntryPayload): Promise<EntryRecord>
    update(id: string, payload: EntryPayload): Promise<EntryRecord>
    remove(id: string): Promise<void>
  }
  /** Fires when the session can no longer be refreshed. Returns an unsubscribe function. */
  onSessionExpired(listener: () => void): () => void
}

export interface ApiClientOptions {
  fetch?: FetchFn
  baseUrl?: string
}

const AUTH_PATH = {
  prelogin: '/auth/prelogin',
  register: '/auth/register',
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
} as const
const ENTRIES_PATH = '/entries'

// Called through a wrapper: a detached window.fetch throws "Illegal invocation".
const browserFetch: FetchFn = (url, init) => globalThis.fetch(url, init)

function buildEntryPath(id: string): string {
  return `${ENTRIES_PATH}/${encodeURIComponent(id)}`
}

export function createApiClient({
  fetch = browserFetch,
  baseUrl = API_BASE_URL,
}: ApiClientOptions = {}): ApiClient {
  const send = createHttp(fetch, baseUrl)
  const expiredListeners = new Set<() => void>()
  const tokens = createTokenManager({
    requestRefresh: async () =>
      parseAccessToken(await send({ method: 'POST', path: AUTH_PATH.refresh }), AUTH_PATH.refresh),
    onExpired: () => expiredListeners.forEach((listener) => listener()),
  })

  async function signIn(path: string, body: LoginRequest | RegisterRequest): Promise<void> {
    tokens.set(parseAccessToken(await send({ method: 'POST', path, body }), path))
  }

  /** Sends with the access token; on 401 renews it once and retries once. */
  async function sendAuthorized(request: HttpRequest): Promise<unknown> {
    const usedToken = tokens.current()
    try {
      return await send({ ...request, accessToken: usedToken })
    } catch (error) {
      if (!hasStatus(error, HTTP_STATUS.UNAUTHORIZED)) throw error
    }

    const renewedToken = await tokens.renew(usedToken)
    if (!renewedToken) throw new SessionExpiredError(request.path)

    try {
      return await send({ ...request, accessToken: renewedToken })
    } catch (error) {
      if (!hasStatus(error, HTTP_STATUS.UNAUTHORIZED)) throw error
      tokens.expire()
      throw new SessionExpiredError(request.path, { cause: error })
    }
  }

  return {
    auth: {
      async prelogin(email) {
        const body = await send({ method: 'POST', path: AUTH_PATH.prelogin, body: { email } })
        return parseKdfParams(body, AUTH_PATH.prelogin)
      },
      register: (request) => signIn(AUTH_PATH.register, request),
      login: (request) => signIn(AUTH_PATH.login, request),
      async logout() {
        tokens.clear()
        try {
          await send({ method: 'POST', path: AUTH_PATH.logout })
        } catch {
          // Best effort: locally the session is already gone.
        }
      },
    },
    entries: {
      async list() {
        const body = await sendAuthorized({ method: 'GET', path: ENTRIES_PATH })
        return parseEntries(body, ENTRIES_PATH)
      },
      async create(payload) {
        const body = await sendAuthorized({ method: 'POST', path: ENTRIES_PATH, body: payload })
        return parseEntry(body, ENTRIES_PATH)
      },
      async update(id, payload) {
        const path = buildEntryPath(id)
        return parseEntry(await sendAuthorized({ method: 'PATCH', path, body: payload }), path)
      },
      async remove(id) {
        await sendAuthorized({ method: 'DELETE', path: buildEntryPath(id) })
      },
    },
    onSessionExpired(listener) {
      expiredListeners.add(listener)
      return () => expiredListeners.delete(listener)
    },
  }
}
