import { ApiError, HTTP_STATUS } from '#core/api/index.ts'
import { TooManyAttemptsError } from './authErrors.ts'
import {
  InvalidCurrentPasswordError,
  VaultChangedError,
  VaultTooLargeError,
} from './passwordChangeErrors.ts'

/** The only place /account/password statuses get a meaning; a 401 arrives as SessionExpiredError. */
export function mapPasswordChangeError(error: unknown): unknown {
  if (!(error instanceof ApiError)) return error

  switch (error.status) {
    case HTTP_STATUS.FORBIDDEN:
      return new InvalidCurrentPasswordError({ cause: error })
    case HTTP_STATUS.CONFLICT:
      return new VaultChangedError({ cause: error })
    case HTTP_STATUS.PAYLOAD_TOO_LARGE:
      return new VaultTooLargeError({ cause: error })
    case HTTP_STATUS.TOO_MANY_REQUESTS:
      return new TooManyAttemptsError({ cause: error })
    default:
      return error
  }
}
