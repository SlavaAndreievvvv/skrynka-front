import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { AUTH_FIELD, readFormFlag, readFormText } from './formFields.ts'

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
