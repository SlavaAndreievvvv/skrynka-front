import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as session from './index.ts'

describe('core/session public API', () => {
  it('exposes the session factory, domain errors and password policy only', () => {
    assert.deepEqual(Object.keys(session).sort(), [
      'AccountExistsError',
      'InvalidCredentialsError',
      'InvalidCurrentPasswordError',
      'MIN_MASTER_PASSWORD_LENGTH',
      'SessionLockedError',
      'TooManyAttemptsError',
      'VaultChangedError',
      'VaultTooLargeError',
      'WeakMasterPasswordError',
      'createLastEmailStore',
      'createSession',
      'hasFormProblems',
      'isEmailWellFormed',
      'isMasterPasswordLongEnough',
      'normalizeEmail',
      'validateLoginForm',
      'validatePasswordChangeForm',
      'validateRegistrationForm',
    ])
  })
})
