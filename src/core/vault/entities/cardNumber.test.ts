import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { maskCardNumber } from './cardNumber.ts'

describe('maskCardNumber', () => {
  it('shows only the last four digits, ignoring spaces and dashes', () => {
    assert.equal(maskCardNumber('4242 4242 4242 4242'), '•••• 4242')
    assert.equal(maskCardNumber('5375-4141-0000-1234'), '•••• 1234')
    assert.equal(maskCardNumber('378282246310005'), '•••• 0005')
  })

  it('returns null for anything that is not a card number (it stays fully hidden)', () => {
    for (const cardNumber of ['', '1234', 'not a card', '4242 4242 4242 424x', '1'.repeat(20)]) {
      assert.equal(maskCardNumber(cardNumber), null, cardNumber)
    }
  })
})
