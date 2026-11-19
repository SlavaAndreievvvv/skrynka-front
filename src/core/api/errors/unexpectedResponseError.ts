/** A 2xx body that breaks the contract; not an ApiError, the status was fine. */
export class UnexpectedResponseError extends Error {
  readonly path: string

  constructor(path: string) {
    super(`Unexpected response from ${path}`)
    this.name = 'UnexpectedResponseError'
    this.path = path
  }
}
