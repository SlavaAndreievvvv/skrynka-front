/** No response at all (offline, DNS, CORS); the original error is in `cause`. */
export class NetworkError extends Error {
  readonly path: string

  constructor(path: string, options?: ErrorOptions) {
    super(`No response from ${path}`, options)
    this.name = 'NetworkError'
    this.path = path
  }
}

/** A cancel is not an error: callers let it pass. */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
