import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  AUTH_FIELD,
  isAuthField,
  isSecretField,
  readFormFlag,
  readFormText,
  readLoginForm,
  readPasswordChangeForm,
  readRegistrationForm,
} from './formFields.ts'

function buildFormData(fields: Record<string, string>): FormData {
  const formData = new FormData()
  for (const [name, fieldValue] of Object.entries(fields)) formData.append(name, fieldValue)
  return formData
}

describe('form field readers', () => {
  it('readFormText returns the text value, or "" when missing or a file', () => {
    const formData = buildFormData({ [AUTH_FIELD.email]: 'user@example.com' })
    formData.append('upload', new Blob(['x']))
    assert.equal(readFormText(formData, AUTH_FIELD.email), 'user@example.com')
    assert.equal(readFormText(formData, AUTH_FIELD.password), '')
    assert.equal(readFormText(formData, 'upload'), '')
  })

  it('readFormFlag is true only when the checkbox was submitted', () => {
    assert.equal(readFormFlag(buildFormData({ [AUTH_FIELD.recoveryWarning]: 'on' }), AUTH_FIELD.recoveryWarning), true)
    assert.equal(readFormFlag(buildFormData({}), AUTH_FIELD.recoveryWarning), false)
  })
})

describe('form readers', () => {
  it('readLoginForm reads email and password', () => {
    const formData = buildFormData({ [AUTH_FIELD.email]: 'a@b.c', [AUTH_FIELD.password]: 'pw' })
    assert.deepEqual(readLoginForm(formData), { email: 'a@b.c', password: 'pw' })
  })

  it('readRegistrationForm also reads the confirmation and the warning checkbox', () => {
    const formData = buildFormData({
      [AUTH_FIELD.email]: 'a@b.c',
      [AUTH_FIELD.password]: 'pw',
      [AUTH_FIELD.passwordConfirmation]: 'pw2',
      [AUTH_FIELD.recoveryWarning]: 'on',
    })
    assert.deepEqual(readRegistrationForm(formData), {
      email: 'a@b.c',
      password: 'pw',
      passwordConfirmation: 'pw2',
      isRecoveryWarningAccepted: true,
    })
  })
})

describe('readPasswordChangeForm', () => {
  it('reads the three password inputs', () => {
    const formData = buildFormData({
      [AUTH_FIELD.currentPassword]: 'old',
      [AUTH_FIELD.newPassword]: 'new',
      [AUTH_FIELD.newPasswordConfirmation]: 'new2',
    })
    assert.deepEqual(readPasswordChangeForm(formData), {
      currentPassword: 'old',
      newPassword: 'new',
      newPasswordConfirmation: 'new2',
    })
  })
})

describe('field names', () => {
  it('isAuthField accepts only the auth inputs', () => {
    assert.equal(isAuthField(AUTH_FIELD.passwordConfirmation), true)
    assert.equal(isAuthField('generator-length'), false)
  })

  it('isSecretField marks every password input and nothing else', () => {
    assert.deepEqual(
      Object.values(AUTH_FIELD).filter((field) => !isSecretField(field)),
      [AUTH_FIELD.email, AUTH_FIELD.recoveryWarning],
    )
  })
})
