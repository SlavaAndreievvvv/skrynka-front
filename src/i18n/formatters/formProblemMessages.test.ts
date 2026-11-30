import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import type { CredentialsFormProblem } from '#core/session/index.ts'
import { setLocale } from '../locale/localeState.ts'
import { getCustomFieldProblemMessage, getEntryProblemMessage, getFormProblemMessage } from './formProblemMessages.ts'

describe('getFormProblemMessage', () => {
  afterEach(() => setLocale('uk'))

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

  it('speaks the current language', () => {
    setLocale('en')
    assert.equal(getFormProblemMessage('passwords-differ'), 'The passwords do not match.')
    assert.match(getFormProblemMessage('password-too-short') ?? '', /10 characters/)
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

describe('custom field messages', () => {
  it('the field list: at least one field, at most fifty', () => {
    assert.equal(getEntryProblemMessage('fields', 'required'), 'Додайте хоча б одне поле.')
    assert.match(getEntryProblemMessage('fields', 'too-many'), /50/)
  })

  it('the main value is named by the entry type when the form says so', () => {
    assert.equal(getEntryProblemMessage('value', 'required', 'Номер картки'), 'Заповніть поле «Номер картки».')
  })

  it('a row: a missing or too long name, a too long value', () => {
    assert.equal(getCustomFieldProblemMessage('name', 'required'), 'Вкажіть назву поля.')
    assert.match(getCustomFieldProblemMessage('name', 'too-long'), /100/)
    assert.match(getCustomFieldProblemMessage('value', 'too-long'), /10000/)
  })
})
