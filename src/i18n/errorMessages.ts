import {
  ApiError,
  NetworkError,
  SessionExpiredError,
  UnexpectedResponseError,
} from '../core/api/index.ts'
import { DecryptionError } from '../core/crypto/index.ts'
import {
  AccountExistsError,
  InvalidCredentialsError,
  MIN_MASTER_PASSWORD_LENGTH,
  SessionLockedError,
  TooManyAttemptsError,
  WeakMasterPasswordError,
} from '../core/session/index.ts'
import {
  ENTRY_FIELD_LIMITS,
  EntryNotFoundError,
  EntryTooLargeError,
  InvalidEntryError,
  TooManyRequestsError,
} from '../core/vault/index.ts'
import { uk } from './uk.ts'

const SERVER_ERROR_STATUS = 500
const messages = uk.errors

function getInvalidEntryMessage(error: InvalidEntryError): string {
  const fieldName = uk.vault.entryFieldNames[error.field]
  if (error.problem === 'required') return messages.entryFieldRequired(fieldName)
  return messages.entryFieldTooLong(fieldName, ENTRY_FIELD_LIMITS[error.field])
}

function getApiErrorMessage(error: ApiError): string {
  if (error instanceof SessionExpiredError) return messages.sessionExpired
  if (error.status >= SERVER_ERROR_STATUS) return messages.server
  return messages.requestRejected
}

/**
 * Ukrainian, user-facing text for any thrown value. Never echoes the error's
 * own message. Order: domain errors → crypto → transport → anything else.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof InvalidCredentialsError) return messages.invalidCredentials
  if (error instanceof AccountExistsError) return messages.accountExists
  if (error instanceof TooManyAttemptsError) return messages.tooManyAttempts
  if (error instanceof WeakMasterPasswordError) {
    return messages.weakMasterPassword(MIN_MASTER_PASSWORD_LENGTH)
  }
  if (error instanceof SessionLockedError) return messages.sessionLocked
  if (error instanceof InvalidEntryError) return getInvalidEntryMessage(error)
  if (error instanceof EntryTooLargeError) return messages.entryTooLarge
  if (error instanceof EntryNotFoundError) return messages.entryNotFound
  if (error instanceof TooManyRequestsError) return messages.tooManyRequests
  if (error instanceof DecryptionError) return messages.decryption
  if (error instanceof ApiError) return getApiErrorMessage(error)
  if (error instanceof UnexpectedResponseError) return messages.unexpectedResponse
  if (error instanceof NetworkError) return messages.network
  return messages.unknown
}
