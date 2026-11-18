import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { withWiped } from './wipe.ts'

describe('withWiped', () => {
  it('returns the result and zeroes the bytes afterwards', async () => {
    const bytes = new Uint8Array([1, 2, 3])
    const seen = await withWiped(bytes, (b) => [...b])
    assert.deepEqual(seen, [1, 2, 3])
    assert.deepEqual([...bytes], [0, 0, 0])
  })

  it('awaits async work before wiping', async () => {
    const bytes = new Uint8Array([9, 9])
    const sum = await withWiped(bytes, async (b) => {
      await new Promise((resolve) => setTimeout(resolve, 5))
      return b[0] + b[1]
    })
    assert.equal(sum, 18)
    assert.deepEqual([...bytes], [0, 0])
  })

  it('wipes even when the callback throws', async () => {
    const bytes = new Uint8Array([7, 7])
    await assert.rejects(
      withWiped(bytes, () => {
        throw new Error('boom')
      }),
      /boom/,
    )
    assert.deepEqual([...bytes], [0, 0])
  })
})
