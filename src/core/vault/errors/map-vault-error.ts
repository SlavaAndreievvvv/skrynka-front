import { ApiError, HTTP_STATUS } from '../../api/index.ts'
import { EntryNotFoundError, TooManyRequestsError } from './vault-errors.ts'

/**
 * The only place where /entries HTTP statuses get a domain meaning.
 * Everything else (SessionExpiredError, NetworkError, …) passes through.
 */
export function mapVaultError(error: unknown): unknown {
  if (!(error instanceof ApiError)) return error

  switch (error.status) {
    case HTTP_STATUS.NOT_FOUND:
      return new EntryNotFoundError({ cause: error })
    case HTTP_STATUS.TOO_MANY_REQUESTS:
      return new TooManyRequestsError({ cause: error })
    default:
      return error
  }
}
