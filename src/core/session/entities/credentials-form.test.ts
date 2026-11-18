import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { hasFormProblems, validateLoginForm, validateRegistrationForm } from './credentials-form.ts'

const VALID_REGISTRATION = {
  email: ' User@Example.com ',
  password: 'long enough password',
  passwordConfirmation: 'long enough password',
  isRecoveryWarningAccepted: true,
}

describe('validateLoginForm', () => {
  it('accepts a well-formed email and any non-empty password', () => {
    const problems = validateLoginForm({ email: 'user@example.com', password: 'x' })
    assert.deepEqual(problems, {})
    assert.equal(hasFormProblems(problems), false)
  })

  it('reports each field separately', () => {
    assert.deepEqual(validateLoginForm({ email: 'not-an-email', password: '' }), {
      email: 'email-invalid',
      password: 'password-missing',
    })
  })
})

describe('validateRegistrationForm', () => {
  it('accepts a complete form', () => {
    assert.deepEqual(validateRegistrationForm(VALID_REGISTRATION), {})
  })

  it('requires a 10+ character master password', () => {
    const problems = validateRegistrationForm({
      ...VALID_REGISTRATION,
      password: '123456789',
      passwordConfirmation: '123456789',
    })
    assert.deepEqual(problems, { password: 'password-too-short' })
  })

  it('requires the confirmation to match exactly', () => {
    const problems = validateRegistrationForm({
      ...VALID_REGISTRATION,
      passwordConfirmation: 'long enough password ',
    })
    assert.deepEqual(problems, { passwordConfirmation: 'passwords-differ' })
  })

  it('requires accepting the no-recovery warning', () => {
    const problems = validateRegistrationForm({ ...VALID_REGISTRATION, isRecoveryWarningAccepted: false })
    assert.deepEqual(problems, { recoveryWarning: 'warning-not-accepted' })
  })

  it('collects every problem at once', () => {
    const problems = validateRegistrationForm({
      email: '',
      password: 'short',
      passwordConfirmation: 'other',
      isRecoveryWarningAccepted: false,
    })
    assert.deepEqual(Object.keys(problems).sort(), [
      'email',
      'password',
      'passwordConfirmation',
      'recoveryWarning',
    ])
    assert.equal(hasFormProblems(problems), true)
  })
})
