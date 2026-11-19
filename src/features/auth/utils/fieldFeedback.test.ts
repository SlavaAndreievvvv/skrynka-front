import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { addTouchedField, getFieldFeedback, removeSecretFields } from './fieldFeedback.ts'
import { AUTH_FIELD, type AuthField } from './formFields.ts'

const problems = { password: 'password-too-short' } as const

describe('getFieldFeedback', () => {
  it('an untouched field stays neutral, even with a problem', () => {
    assert.deepEqual(getFieldFeedback(AUTH_FIELD.password, problems, new Set()), {
      problem: undefined,
      isValid: false,
    })
  })

  it('a touched field shows its problem', () => {
    const touched = new Set<AuthField>([AUTH_FIELD.password])
    assert.deepEqual(getFieldFeedback(AUTH_FIELD.password, problems, touched), {
      problem: 'password-too-short',
      isValid: false,
    })
  })

  it('a touched field without a problem is valid — the error is gone once fixed', () => {
    const touched = new Set<AuthField>([AUTH_FIELD.password])
    assert.deepEqual(getFieldFeedback(AUTH_FIELD.password, {}, touched), { problem: undefined, isValid: true })
  })
})

describe('touched fields', () => {
  it('addTouchedField adds once and keeps the same set when nothing changes', () => {
    const touched = addTouchedField(new Set(), AUTH_FIELD.email)
    assert.deepEqual([...touched], [AUTH_FIELD.email])
    assert.equal(addTouchedField(touched, AUTH_FIELD.email), touched)
  })

  it('removeSecretFields forgets both password fields and keeps the rest', () => {
    const touched = new Set<AuthField>(Object.values(AUTH_FIELD))
    assert.deepEqual([...removeSecretFields(touched)], [AUTH_FIELD.email, AUTH_FIELD.recoveryWarning])
  })
})
