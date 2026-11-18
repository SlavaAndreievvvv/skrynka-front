import type { FetchFn } from '../../src/core/api/index.ts'

interface StoredCookie {
  value: string
  path: string
}

const nodeFetch: FetchFn = (url, init) => fetch(url, init)

/**
 * Node's fetch has no cookie store. This one does what the browser does for
 * our API: keeps Set-Cookie (path-scoped), sends it back, honours deletion.
 */
export function createCookieJarFetch(baseFetch: FetchFn = nodeFetch) {
  const cookies = new Map<string, StoredCookie>()

  function storeSetCookie(setCookie: string) {
    const [pair, ...attributes] = setCookie.split(';').map((part) => part.trim())
    const separator = pair.indexOf('=')
    const name = pair.slice(0, separator)
    const value = pair.slice(separator + 1)
    const readAttribute = (key: string) =>
      attributes.find((attribute) => attribute.toLowerCase().startsWith(`${key}=`))?.slice(key.length + 1)
    const expires = readAttribute('expires')
    const isDeleted = value === '' || (expires !== undefined && Date.parse(expires) <= Date.now())

    if (isDeleted) {
      cookies.delete(name)
      return
    }
    cookies.set(name, { value, path: readAttribute('path') ?? '/' })
  }

  function buildCookieHeader(url: string): string {
    const { pathname } = new URL(url)
    return [...cookies]
      .filter(([, cookie]) => pathname.startsWith(cookie.path))
      .map(([name, cookie]) => `${name}=${cookie.value}`)
      .join('; ')
  }

  const cookieJarFetch: FetchFn = async (url, init) => {
    const headers = new Headers(init.headers)
    const cookieHeader = buildCookieHeader(url)
    if (cookieHeader) headers.set('Cookie', cookieHeader)

    const response = await baseFetch(url, { ...init, headers })
    response.headers.getSetCookie().forEach(storeSetCookie)
    return response
  }

  return { fetch: cookieJarFetch, hasCookie: (name: string) => cookies.has(name) }
}
