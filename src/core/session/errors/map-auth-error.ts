import { ApiError, HTTP_STATUS } from '../../api/index.ts'
import { AccountExistsError, InvalidCredentialsError, TooManyAttemptsError } from './auth-errors.ts'

/**
 * The only place where auth HTTP statuses get a domain meaning.
 * Anything else (NetworkError, RangeError from KDF checks, …) passes through.
 */
export function mapAuthError(error: unknown): unknown {
  if (!(error instanceof ApiError)) return error

  switch (error.status) {
    case HTTP_STATUS.UNAUTHORIZED:
      return new InvalidCredentialsError({ cause: error })
    case HTTP_STATUS.CONFLICT:
      return new AccountExistsError({ cause: error })
    case HTTP_STATUS.TOO_MANY_REQUESTS:
      return new TooManyAttemptsError({ cause: error })
    default:
      return error
  }
}
