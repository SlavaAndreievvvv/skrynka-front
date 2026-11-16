import { ApiError } from './errors/api-error.ts'
import { HTTP_STATUS } from './errors/http-status.ts'
import { isAbortError, NetworkError } from './errors/network-error.ts'
import { UnexpectedResponseError } from './errors/unexpected-response-error.ts'

/** Narrow fetch signature: easy to fake in tests, satisfied by window.fetch. */
export type FetchFn = (url: string, init: RequestInit) => Promise<Response>

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE'

export interface HttpRequest {
  method: HttpMethod
  /** Path below the API base URL, e.g. `/entries`. */
  path: string
  body?: unknown
  accessToken?: string
}

export type SendFn = <T>(request: HttpRequest) => Promise<T>

/**
 * JSON over fetch. Failures: no response → NetworkError (AbortError passes
 * through untouched), non-2xx → ApiError, unreadable body → UnexpectedResponseError.
 */
export function createHttp(fetchFn: FetchFn, baseUrl: string): SendFn {
  return async function send<T>(request: HttpRequest): Promise<T> {
    const response = await fetchResponse(fetchFn, baseUrl, request)
    if (!response.ok) throw new ApiError(response.status, request.path)
    return readBody<T>(response, request.path)
  }
}

async function fetchResponse(
  fetchFn: FetchFn,
  baseUrl: string,
  request: HttpRequest,
): Promise<Response> {
  try {
    return await fetchFn(baseUrl + request.path, buildRequestInit(request))
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new NetworkError(request.path, { cause: error })
  }
}

function buildRequestInit({ method, body, accessToken }: HttpRequest): RequestInit {
  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
  return {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    // The refresh cookie is scoped to /api/auth on the same origin.
    credentials: 'same-origin',
    // Responses may contain ciphertext and tokens: keep them out of the HTTP cache.
    cache: 'no-store',
  }
}

async function readBody<T>(response: Response, path: string): Promise<T> {
  if (response.status === HTTP_STATUS.NO_CONTENT) return undefined as T
  try {
    return (await response.json()) as T
  } catch {
    throw new UnexpectedResponseError(response.status, path)
  }
}
