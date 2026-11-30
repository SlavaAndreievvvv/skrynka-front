import {
  ApiError,
  NetworkError,
  SessionExpiredError,
  UnexpectedResponseError,
} from '#core/api/index.ts'
import { DecryptionError } from '#core/crypto/index.ts'
import {
  AccountExistsError,
  InvalidCredentialsError,
  InvalidCurrentPasswordError,
  MIN_MASTER_PASSWORD_LENGTH,
  SessionLockedError,
  TooManyAttemptsError,
  VaultChangedError,
  VaultTooLargeError,
  WeakMasterPasswordError,
} from '#core/session/index.ts'
import {
  BackupPasswordError,
  EntryNotFoundError,
  EntryTooLargeError,
  InvalidBackupError,
  InvalidEntryError,
  StaleImportError,
  TooManyRequestsError,
  type InvalidBackupProblem,
} from '#core/vault/index.ts'
import { getMessages } from '../locale/getMessages.ts'
import { getCustomFieldProblemMessage, getEntryProblemMessage } from './formProblemMessages.ts'

const SERVER_ERROR_STATUS = 500

function getBackupProblemMessage(problem: InvalidBackupProblem): string {
  const messages = getMessages().errors
  const messageByProblem: Record<InvalidBackupProblem, string> = {
    'not-json': messages.backupNotJson,
    'not-skrynka': messages.backupNotSkrynka,
    'unsupported-version': messages.backupUnsupportedVersion,
    malformed: messages.backupMalformed,
  }
  return messageByProblem[problem]
}

function getInvalidEntryMessage(error: InvalidEntryError): string {
  if (error.customField) return getCustomFieldProblemMessage(error.customField.part, error.problem)
  return getEntryProblemMessage(error.field, error.problem)
}

function getApiErrorMessage(error: ApiError): string {
  const messages = getMessages().errors
  if (error instanceof SessionExpiredError) return messages.sessionExpired
  if (error.status >= SERVER_ERROR_STATUS) return messages.server
  return messages.requestRejected
}

/** Never echoes the error's own message. Order: domain → crypto → transport → anything. */
export function getErrorMessage(error: unknown): string {
  const messages = getMessages().errors
  if (error instanceof InvalidCredentialsError) return messages.invalidCredentials
  if (error instanceof AccountExistsError) return messages.accountExists
  if (error instanceof TooManyAttemptsError) return messages.tooManyAttempts
  if (error instanceof WeakMasterPasswordError) {
    return messages.weakMasterPassword(MIN_MASTER_PASSWORD_LENGTH)
  }
  if (error instanceof InvalidCurrentPasswordError) return messages.invalidCurrentPassword
  if (error instanceof VaultChangedError) return messages.vaultChanged
  if (error instanceof VaultTooLargeError) return messages.vaultTooLarge
  if (error instanceof SessionLockedError) return messages.sessionLocked
  if (error instanceof InvalidEntryError) return getInvalidEntryMessage(error)
  if (error instanceof EntryTooLargeError) return messages.entryTooLarge
  if (error instanceof EntryNotFoundError) return messages.entryNotFound
  if (error instanceof TooManyRequestsError) return messages.tooManyRequests
  if (error instanceof InvalidBackupError) return getBackupProblemMessage(error.problem)
  if (error instanceof BackupPasswordError) return messages.backupPassword
  if (error instanceof StaleImportError) return messages.staleImport
  if (error instanceof DecryptionError) return messages.decryption
  if (error instanceof ApiError) return getApiErrorMessage(error)
  if (error instanceof UnexpectedResponseError) return messages.unexpectedResponse
  if (error instanceof NetworkError) return messages.network
  return messages.unknown
}
