import { ApiError } from './api-error.ts'

/** A 2xx response whose body breaks the API contract (unreadable or wrong shape). */
export class UnexpectedResponseError extends ApiError {
  constructor(status: number, path: string) {
    super(status, path)
    this.message = `Unexpected response from ${path}`
    this.name = 'UnexpectedResponseError'
  }
}
