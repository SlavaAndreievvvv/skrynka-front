import { ApiError } from './apiError.ts'
import { HTTP_STATUS } from '../entities/httpStatus.ts'

/** A 401 refresh could not recover; listeners have already locked the vault. */
export class SessionExpiredError extends ApiError {
  constructor(path: string, options?: ErrorOptions) {
    super(HTTP_STATUS.UNAUTHORIZED, path, options)
    this.name = 'SessionExpiredError'
  }
}
