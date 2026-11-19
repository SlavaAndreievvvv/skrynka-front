import { ApiError, HTTP_STATUS } from '#core/api/index.ts'
import { AccountExistsError, InvalidCredentialsError, TooManyAttemptsError } from './authErrors.ts'

/** The only place auth statuses get a meaning; anything else passes through. */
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
