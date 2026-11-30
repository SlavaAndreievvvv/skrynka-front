import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { SUGGESTED_LABELS } from './entryLabels.ts'
import { getEntryTemplate } from './entryTemplates.ts'

describe('getEntryTemplate', () => {
  it('a type gives a new entry its named fields', () => {
    assert.deepEqual(getEntryTemplate('password').fields, ['login', 'password'])
    assert.deepEqual(getEntryTemplate('card').fields, ['cardNumber', 'cardholder', 'expiry', 'cvv', 'pin'])
    assert.deepEqual(getEntryTemplate('wifi').fields, ['networkName', 'password'])
    assert.deepEqual(getEntryTemplate('ssh-key').fields, ['privateKey', 'publicKey', 'host'])
    assert.deepEqual(getEntryTemplate('env').fields, [])
  })

  it('matches the type case-insensitively and ignores surrounding spaces', () => {
    assert.deepEqual(getEntryTemplate('  WiFi ').fields, ['networkName', 'password'])
  })

  it('any other type (also an Object.prototype key) gets a single «value» field', () => {
    for (const label of ['my-own-type', 'constructor', '__proto__', '']) {
      assert.deepEqual(getEntryTemplate(label), { fields: ['value'] }, label)
    }
  })

  it('every template type is offered in the type suggestions', () => {
    for (const label of ['password', 'card', 'wifi', 'ssh-key', 'env']) {
      assert.ok(SUGGESTED_LABELS.some((suggested) => suggested === label), label)
    }
  })
})
