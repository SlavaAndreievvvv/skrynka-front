import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { describe, it } from 'node:test'
import { base64ToBytes, bytesToBase64 } from './base64.ts'

describe('base64', () => {
  it('matches Node Buffer encoding for 0..64 bytes', () => {
    for (let n = 0; n <= 64; n++) {
      const bytes = new Uint8Array(randomBytes(n))
      const expected = Buffer.from(bytes).toString('base64')
      assert.equal(bytesToBase64(bytes), expected)
      assert.deepEqual(base64ToBytes(expected), bytes)
    }
  })

  it('round-trips large inputs (chunked encoding)', () => {
    const bytes = new Uint8Array(randomBytes(200_000))
    assert.deepEqual(base64ToBytes(bytesToBase64(bytes)), bytes)
  })

  it('throws on malformed base64', () => {
    assert.throws(() => base64ToBytes('not base64!'))
  })
})
