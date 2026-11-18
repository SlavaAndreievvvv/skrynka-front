import type { FetchFn } from '../services/http-client.ts'

export interface RecordedRequest {
  method: string
  /** Path below the base URL, e.g. `/entries`. */
  path: string
  headers: Headers
  body: unknown
  init: RequestInit
}

export interface FakeResponse {
  status: number
  body?: unknown
}

export type FakeRoute = (request: RecordedRequest) => FakeResponse | Promise<FakeResponse>

export const TEST_BASE_URL = '/api'

/** In-memory fetch: records every request and answers via `route`. */
export function createFakeFetch(route: FakeRoute) {
  const requests: RecordedRequest[] = []

  const fetch: FetchFn = async (url, init) => {
    const request: RecordedRequest = {
      method: init.method ?? 'GET',
      path: url.slice(TEST_BASE_URL.length),
      headers: new Headers(init.headers),
      body: typeof init.body === 'string' ? JSON.parse(init.body) : undefined,
      init,
    }
    requests.push(request)
    const { status, body } = await route(request)
    const payload = status === 204 || body === undefined ? null : JSON.stringify(body)
    return new Response(payload, { status, headers: { 'Content-Type': 'application/json' } })
  }

  const count = (method: string, path: string) =>
    requests.filter((r) => r.method === method && r.path === path).length

  return { fetch, requests, count }
}

export const offlineFetch: FetchFn = async () => {
  throw new TypeError('Failed to fetch')
}

export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
