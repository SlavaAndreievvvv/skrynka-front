import { ApiError, HTTP_STATUS } from '#core/api/index.ts'
import { TooManyAttemptsError } from './authErrors.ts'
import { InvalidCurrentPasswordError, VaultChangedError } from './passwordChangeErrors.ts'

/**
 * The only place where /account/password statuses get a domain meaning.
 * A 401 never reaches here as such: the API client refreshes, and an
 * unrecoverable one is a SessionExpiredError (the session is already locked).
 */
export function mapPasswordChangeError(error: unknown): unknown {
  if (!(error instanceof ApiError)) return error

  switch (error.status) {
    case HTTP_STATUS.FORBIDDEN:
      return new InvalidCurrentPasswordError({ cause: error })
    case HTTP_STATUS.CONFLICT:
      return new VaultChangedError({ cause: error })
    case HTTP_STATUS.TOO_MANY_REQUESTS:
      return new TooManyAttemptsError({ cause: error })
    default:
      return error
  }
}
