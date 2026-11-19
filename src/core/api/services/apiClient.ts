import type {
  ChangePasswordRequest,
  EntryPayload,
  EntryRecord,
  KdfParamsResponse,
  LoginRequest,
  RegisterRequest,
} from '../dto/apiContract.ts'
import {
  ACCOUNT_PATH,
  API_BASE_URL,
  AUTH_PATH,
  buildEntryPath,
  ENTRIES_IMPORT_PATH,
  ENTRIES_PATH,
} from '../entities/apiPaths.ts'
import { HTTP_STATUS } from '../entities/httpStatus.ts'
import { hasStatus } from '../errors/apiError.ts'
import { SessionExpiredError } from '../errors/sessionExpiredError.ts'
import {
  parseAccessToken,
  parseEntries,
  parseEntry,
  parseKdfParams,
} from '../mappers/responseParsers.ts'
import { createHttpClient, type FetchFn, type HttpRequest } from './httpClient.ts'
import { createTokenManager } from './tokenManager.ts'

export interface ApiClient {
  auth: {
    prelogin(email: string): Promise<KdfParamsResponse>
    register(request: RegisterRequest): Promise<void>
    login(request: LoginRequest): Promise<void>
    /** Never fails: the token is dropped locally even if the request does. */
    logout(): Promise<void>
  }
  account: {
    /**
     * Swaps credentials and every entry in one server transaction. All other
     * sessions end; this one continues with the access token from the response.
     */
    changePassword(request: ChangePasswordRequest): Promise<void>
  }
  /** On an unrecoverable 401 these throw SessionExpiredError (after notifying listeners). */
  entries: {
    list(): Promise<EntryRecord[]>
    create(payload: EntryPayload): Promise<EntryRecord>
    update(id: string, payload: EntryPayload): Promise<EntryRecord>
    remove(id: string): Promise<void>
    /** Stores the whole batch or nothing (one INSERT on the server). */
    importBatch(payloads: EntryPayload[]): Promise<EntryRecord[]>
  }
  /** Fires when the session can no longer be refreshed. Returns an unsubscribe function. */
  onSessionExpired(listener: () => void): () => void
}

export interface ApiClientOptions {
  fetch?: FetchFn
  baseUrl?: string
}

// Called through a wrapper: a detached window.fetch throws "Illegal invocation".
const browserFetch: FetchFn = (url, init) => globalThis.fetch(url, init)

export function createApiClient({
  fetch = browserFetch,
  baseUrl = API_BASE_URL,
}: ApiClientOptions = {}): ApiClient {
  const send = createHttpClient(fetch, baseUrl)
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
    account: {
      async changePassword(request) {
        const path = ACCOUNT_PATH.password
        tokens.set(parseAccessToken(await sendAuthorized({ method: 'POST', path, body: request }), path))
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
      async importBatch(payloads) {
        const path = ENTRIES_IMPORT_PATH
        const body = await sendAuthorized({ method: 'POST', path, body: { entries: payloads } })
        return parseEntries(body, path)
      },
    },
    onSessionExpired(listener) {
      expiredListeners.add(listener)
      return () => expiredListeners.delete(listener)
    },
  }
}
