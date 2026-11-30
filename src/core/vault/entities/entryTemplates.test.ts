import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { SUGGESTED_LABELS } from './entryLabels.ts'
import { getBuiltInFields, getEntryTemplate } from './entryTemplates.ts'

describe('getEntryTemplate', () => {
  it('a card names its value and adds holder, expiry and secret CVV / PIN', () => {
    const template = getEntryTemplate('card')
    assert.equal(template.valueKind, 'cardNumber')
    assert.deepEqual(
      template.fields.map((field) => [field.key, field.isSecret]),
      [
        ['cardholder', false],
        ['expiry', false],
        ['cvv', true],
        ['pin', true],
      ],
    )
  })

  it('env has no main value', () => {
    assert.equal(getEntryTemplate('env').valueKind, null)
  })

  it('matches the type case-insensitively and ignores surrounding spaces', () => {
    assert.equal(getEntryTemplate('  WiFi ').valueKind, 'password')
  })

  it('any other type (also an Object.prototype key) gets a plain value and no fields', () => {
    for (const label of ['my-own-type', 'constructor', '__proto__', '']) {
      assert.deepEqual(getEntryTemplate(label), { valueKind: 'value', hasLogin: true, fields: [] }, label)
    }
  })

  it('every template type is offered in the type suggestions', () => {
    for (const label of ['password', 'card', 'wifi', 'ssh-key', 'env']) {
      assert.ok(SUGGESTED_LABELS.some((suggested) => suggested === label), label)
    }
  })
})

describe('getBuiltInFields', () => {
  const entry = (label: string, filled: { username?: string; value?: string; url?: string } = {}) => ({
    label,
    value: '',
    ...filled,
  })

  it('a sign-in (and any unknown type) shows username, value and website', () => {
    assert.deepEqual(getBuiltInFields(entry('password')), ['username', 'value', 'url'])
    assert.deepEqual(getBuiltInFields(entry('my-type')), ['username', 'value', 'url'])
  })

  it('a card or wifi shows only the main value; env shows nothing built in', () => {
    assert.deepEqual(getBuiltInFields(entry('card')), ['value'])
    assert.deepEqual(getBuiltInFields(entry('wifi')), ['value'])
    assert.deepEqual(getBuiltInFields(entry('env')), [])
  })

  it('a row already shown in an open form stays, even emptied (the input must not vanish while typing)', () => {
    assert.deepEqual(getBuiltInFields(entry('card'), new Set(['username'])), ['username', 'value'])
  })

  it('a filled row stays visible whatever the type (nothing saved is hidden)', () => {
    assert.deepEqual(getBuiltInFields(entry('card', { username: 'me', url: 'bank.ua' })), ['username', 'value', 'url'])
    assert.deepEqual(getBuiltInFields(entry('env', { value: 'old secret' })), ['value'])
  })
})
