import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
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
} from '#core/vault/index.ts'
import { getErrorMessage } from './errorMessages.ts'
import { en } from '../en/index.ts'
import { setLocale } from '../locale/localeState.ts'
import { uk } from '../uk/index.ts'

const messages = uk.errors

describe('getErrorMessage', () => {
  afterEach(() => setLocale('uk'))

  it('has a dedicated Ukrainian message for every domain and transport error', () => {
    const cases: [unknown, string][] = [
      [new InvalidCredentialsError(), messages.invalidCredentials],
      [new AccountExistsError(), messages.accountExists],
      [new TooManyAttemptsError(), messages.tooManyAttempts],
      [new WeakMasterPasswordError(), messages.weakMasterPassword(10)],
      [new SessionLockedError(), messages.sessionLocked],
      [new InvalidCurrentPasswordError(), messages.invalidCurrentPassword],
      [new VaultChangedError(), messages.vaultChanged],
      [new VaultTooLargeError(), messages.vaultTooLarge],
      [new EntryTooLargeError(), messages.entryTooLarge],
      [new EntryNotFoundError(), messages.entryNotFound],
      [new TooManyRequestsError(), messages.tooManyRequests],
      [new InvalidBackupError('not-json'), messages.backupNotJson],
      [new InvalidBackupError('not-skrynka'), messages.backupNotSkrynka],
      [new InvalidBackupError('unsupported-version'), messages.backupUnsupportedVersion],
      [new InvalidBackupError('malformed'), messages.backupMalformed],
      [new BackupPasswordError(), messages.backupPassword],
      [new StaleImportError(), messages.staleImport],
      [new DecryptionError(), messages.decryption],
      [new SessionExpiredError('/entries'), messages.sessionExpired],
      [new UnexpectedResponseError('/entries'), messages.unexpectedResponse],
      [new NetworkError('/entries'), messages.network],
      [new ApiError(500, '/entries'), messages.server],
      [new ApiError(400, '/entries'), messages.requestRejected],
    ]
    for (const [error, expected] of cases) {
      assert.equal(getErrorMessage(error), expected, (error as Error).name)
    }
  })

  it('SessionExpiredError wins over its ApiError base class', () => {
    assert.notEqual(getErrorMessage(new SessionExpiredError('/x')), messages.requestRejected)
  })

  it('names the invalid field and its limit', () => {
    assert.equal(getErrorMessage(new InvalidEntryError('name', 'required')), 'Заповніть поле «Назва».')
    assert.equal(
      getErrorMessage(new InvalidEntryError('note', 'too-long')),
      'Поле «Нотатка» може містити не більше 5000 символів.',
    )
  })

  it('names the custom field row problem', () => {
    assert.equal(
      getErrorMessage(new InvalidEntryError('fields', 'required', { index: 2, part: 'name' })),
      'Вкажіть назву поля.',
    )
    assert.equal(getErrorMessage(new InvalidEntryError('fields', 'required')), 'Додайте хоча б одне поле.')
  })

  it('accepts anything and never echoes the original message', () => {
    for (const thrown of [new Error('SECRET-DETAIL'), 'SECRET-DETAIL', null, undefined, 42]) {
      assert.equal(getErrorMessage(thrown), messages.unknown)
    }
  })

  it('speaks the current language', () => {
    setLocale('en')
    assert.equal(getErrorMessage(new InvalidCredentialsError()), en.errors.invalidCredentials)
    assert.equal(getErrorMessage(new InvalidBackupError('malformed')), en.errors.backupMalformed)
    assert.equal(getErrorMessage(new InvalidEntryError('name', 'required')), 'Fill in the “Name” field.')
    assert.equal(getErrorMessage(null), en.errors.unknown)
  })
})
