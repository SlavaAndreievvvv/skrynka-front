import type { FetchFn } from '../../src/core/api/index.ts'

const SPOILED_ACCESS_TOKEN = 'Bearer expired.or.invalid'

/** Counts refresh calls and can spoil the next N access tokens (simulated expiry). */
export function createRequestProbe(baseFetch: FetchFn) {
  let refreshCalls = 0
  let tokensToSpoil = 0

  const probeFetch: FetchFn = (url, init) => {
    if (new URL(url).pathname.endsWith('/auth/refresh')) refreshCalls++
    const headers = new Headers(init.headers)
    if (tokensToSpoil > 0 && headers.has('Authorization')) {
      tokensToSpoil--
      headers.set('Authorization', SPOILED_ACCESS_TOKEN)
    }
    return baseFetch(url, { ...init, headers })
  }

  return {
    fetch: probeFetch,
    countRefreshCalls: () => refreshCalls,
    spoilNextAccessTokens: (count: number) => {
      tokensToSpoil = count
    },
  }
}
