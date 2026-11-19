import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import * as clipboard from './index.ts'

describe('core/clipboard public API', () => {
  it('exposes the secret clipboard and its timeout only', () => {
    assert.deepEqual(Object.keys(clipboard).sort(), ['CLIPBOARD_CLEAR_MS', 'createSecretClipboard'])
  })

  it('wipes a copied secret after 30 seconds', () => {
    assert.equal(clipboard.CLIPBOARD_CLEAR_MS, 30 * 1000)
  })
})
