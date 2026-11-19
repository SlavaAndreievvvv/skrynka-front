import { ApiError, HTTP_STATUS } from '#core/api/index.ts'
import { EntryNotFoundError, TooManyRequestsError } from './vaultErrors.ts'

/** The only place /entries statuses get a meaning; anything else passes through. */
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
