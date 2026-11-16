/**
 * The server answered with a non-2xx status. Carries only the status and the
 * request path — never the server's message or the request body. Domain layers
 * map it to their own errors; UI text comes from i18n.
 */
export class ApiError extends Error {
  readonly status: number
  readonly path: string

  constructor(status: number, path: string, options?: ErrorOptions) {
    super(`API request to ${path} failed with status ${status}`, options)
    this.name = 'ApiError'
    this.status = status
    this.path = path
  }
}

export function hasStatus(error: unknown, status: number): error is ApiError {
  return error instanceof ApiError && error.status === status
}
