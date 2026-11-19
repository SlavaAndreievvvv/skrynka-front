import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { CredentialsFormProblem } from '#core/session/index.ts'
import { getEntryProblemMessage, getFormProblemMessage } from './formProblemMessages.ts'

describe('getFormProblemMessage', () => {
  it('has a distinct Ukrainian message for every form problem', () => {
    const problems: CredentialsFormProblem[] = [
      'email-invalid',
      'password-missing',
      'password-too-short',
      'password-unchanged',
      'passwords-differ',
      'warning-not-accepted',
    ]
    const messages = problems.map(getFormProblemMessage)
    assert.equal(new Set(messages).size, problems.length)
    for (const message of messages) assert.ok(message && message.length > 0)
    assert.match(getFormProblemMessage('password-too-short') ?? '', /10 символів/)
  })

  it('returns undefined for a field without a problem', () => {
    assert.equal(getFormProblemMessage(undefined), undefined)
  })
})

describe('getEntryProblemMessage', () => {
  it('names the field and, for too-long, its limit', () => {
    assert.equal(getEntryProblemMessage('name', 'required'), 'Заповніть поле «Назва».')
    assert.match(getEntryProblemMessage('note', 'too-long'), /Нотатка/)
    assert.match(getEntryProblemMessage('note', 'too-long'), /5000|5 000/)
  })
})
