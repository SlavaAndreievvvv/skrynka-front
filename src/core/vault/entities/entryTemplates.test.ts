import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { SUGGESTED_LABELS } from './entryLabels.ts'
import { getEntryTemplate } from './entryTemplates.ts'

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
      assert.deepEqual(getEntryTemplate(label), { valueKind: 'value', fields: [] }, label)
    }
  })

  it('every template type is offered in the type suggestions', () => {
    for (const label of ['password', 'card', 'wifi', 'ssh-key', 'env']) {
      assert.ok(SUGGESTED_LABELS.some((suggested) => suggested === label), label)
    }
  })
})
