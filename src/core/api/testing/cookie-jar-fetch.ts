import type { FetchFn } from '../http.ts'

interface StoredCookie {
  value: string
  path: string
}

/**
 * Node's fetch has no cookie store. This one does what the browser does for
 * our API: keeps Set-Cookie (path-scoped), sends it back, honours deletion.
 */
export function createCookieJarFetch(base: FetchFn = (url, init) => fetch(url, init)) {
  const jar = new Map<string, StoredCookie>()

  function store(setCookie: string) {
    const [pair, ...attributes] = setCookie.split(';').map((part) => part.trim())
    const separator = pair.indexOf('=')
    const name = pair.slice(0, separator)
    const value = pair.slice(separator + 1)
    const attribute = (key: string) =>
      attributes.find((a) => a.toLowerCase().startsWith(`${key}=`))?.slice(key.length + 1)
    const expires = attribute('expires')
    const expired = value === '' || (expires !== undefined && Date.parse(expires) <= Date.now())
    if (expired) jar.delete(name)
    else jar.set(name, { value, path: attribute('path') ?? '/' })
  }

  const cookieJarFetch: FetchFn = async (url, init) => {
    const { pathname } = new URL(url)
    const cookies = [...jar]
      .filter(([, cookie]) => pathname.startsWith(cookie.path))
      .map(([name, cookie]) => `${name}=${cookie.value}`)
    const headers = new Headers(init.headers)
    if (cookies.length > 0) headers.set('Cookie', cookies.join('; '))

    const response = await base(url, { ...init, headers })
    response.headers.getSetCookie().forEach(store)
    return response
  }

  return { fetch: cookieJarFetch, has: (name: string) => jar.has(name) }
}

/** Counts refresh calls and can spoil the next N access tokens (simulated expiry). */
export function createRequestProbe(base: FetchFn) {
  let refreshCalls = 0
  let tokensToSpoil = 0

  const probeFetch: FetchFn = (url, init) => {
    if (new URL(url).pathname.endsWith('/auth/refresh')) refreshCalls++
    const headers = new Headers(init.headers)
    if (tokensToSpoil > 0 && headers.has('Authorization')) {
      tokensToSpoil--
      headers.set('Authorization', 'Bearer expired.or.invalid')
    }
    return base(url, { ...init, headers })
  }

  return {
    fetch: probeFetch,
    refreshCalls: () => refreshCalls,
    spoilNextAccessTokens: (count: number) => {
      tokensToSpoil = count
    },
  }
}
