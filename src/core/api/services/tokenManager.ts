import { hasStatus } from '../errors/apiError.ts'
import { HTTP_STATUS } from '../entities/httpStatus.ts'

export interface TokenManagerOptions {
  requestRefresh: () => Promise<string>
  onExpired: () => void
}

export interface TokenManager {
  current(): string | undefined
  set(token: string): void
  clear(): void
  /** After a 401: reuses a token renewed meanwhile, else shares ONE refresh (the server rotates refresh tokens). */
  renew(staleToken: string | undefined): Promise<string | undefined>
  /** Drops the token and notifies once — only if a session was live. */
  expire(): void
}

/** The access token lives only in this closure — never in storage or React state. */
export function createTokenManager({
  requestRefresh,
  onExpired,
}: TokenManagerOptions): TokenManager {
  let token: string | undefined
  // Bumped on every set/clear: a refresh from an older session cannot overwrite a newer token.
  let generation = 0
  let inFlight: Promise<string | undefined> | undefined

  function setToken(next: string | undefined) {
    token = next
    generation++
  }

  function expire() {
    if (token === undefined) return
    setToken(undefined)
    onExpired()
  }

  async function refresh(): Promise<string | undefined> {
    const startedIn = generation
    try {
      const fresh = await requestRefresh()
      if (startedIn !== generation) return token
      setToken(fresh)
      return fresh
    } catch (error) {
      if (startedIn !== generation) return token
      // Only a rejected refresh token ends the session; e.g. offline keeps it.
      if (!hasStatus(error, HTTP_STATUS.UNAUTHORIZED)) throw error
      expire()
      return undefined
    }
  }

  return {
    current: () => token,
    set: (next) => setToken(next),
    clear: () => setToken(undefined),
    expire,
    renew(staleToken) {
      if (token !== undefined && token !== staleToken) return Promise.resolve(token)
      inFlight ??= refresh().finally(() => {
        inFlight = undefined
      })
      return inFlight
    },
  }
}
