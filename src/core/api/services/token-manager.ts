import { hasStatus } from '../errors/api-error.ts'
import { HTTP_STATUS } from '../entities/http-status.ts'

export interface TokenManagerOptions {
  /** Calls /auth/refresh and returns the new access token. */
  requestRefresh: () => Promise<string>
  /** Called once when a live session turns out to be unrecoverable. */
  onExpired: () => void
}

export interface TokenManager {
  current(): string | undefined
  /** Starts a new session (login / register). */
  set(token: string): void
  /** Ends the session quietly (logout / lock). */
  clear(): void
  /**
   * Gets a usable token after `staleToken` was rejected with 401:
   * - another request already renewed it → returns that token, no refresh;
   * - otherwise refreshes, sharing ONE in-flight refresh between all callers
   *   (the server rotates refresh tokens, so a second refresh would fail).
   * Resolves to `undefined` when the session has expired.
   */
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
  // Bumped on every set/clear, so a refresh that started in an older
  // session can never overwrite the token of a newer (or ended) one.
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
      // `.finally` here only resets closure-local state (allowed by errors.md).
      inFlight ??= refresh().finally(() => {
        inFlight = undefined
      })
      return inFlight
    },
  }
}
