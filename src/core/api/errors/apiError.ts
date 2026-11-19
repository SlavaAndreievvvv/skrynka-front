/** A non-2xx answer: only status and path, never the server message or the request body. */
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
