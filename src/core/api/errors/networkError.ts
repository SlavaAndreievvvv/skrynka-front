/**
 * The request got no response (offline, DNS, CORS, server down).
 * Not an ApiError: there is no status. The original error is kept in `cause`.
 */
export class NetworkError extends Error {
  readonly path: string

  constructor(path: string, options?: ErrorOptions) {
    super(`No response from ${path}`, options)
    this.name = 'NetworkError'
    this.path = path
  }
}

/** A cancelled request is not an application error: callers let it pass through untouched. */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
