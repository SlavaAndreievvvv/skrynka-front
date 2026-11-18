import { ApiError } from './apiError.ts'
import { HTTP_STATUS } from '../entities/httpStatus.ts'

/**
 * A request failed with 401 and refreshing could not recover the session.
 * By the time it is thrown, `onSessionExpired` listeners have already locked
 * the vault — feature code shows the login screen, it does not branch on this.
 */
export class SessionExpiredError extends ApiError {
  constructor(path: string, options?: ErrorOptions) {
    super(HTTP_STATUS.UNAUTHORIZED, path, options)
    this.name = 'SessionExpiredError'
  }
}
