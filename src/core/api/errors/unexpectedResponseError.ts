/**
 * A 2xx response whose body breaks the API contract (unreadable or wrong
 * shape). Not an ApiError: the HTTP status itself was fine.
 */
export class UnexpectedResponseError extends Error {
  readonly path: string

  constructor(path: string) {
    super(`Unexpected response from ${path}`)
    this.name = 'UnexpectedResponseError'
    this.path = path
  }
}
