import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { randomBytes, randomInt, randomItem, shuffle } from './random.ts'

describe('randomBytes', () => {
  it('returns the requested number of distinct random bytes', () => {
    assert.equal(randomBytes(32).length, 32)
    assert.notDeepEqual(randomBytes(32), randomBytes(32))
  })
})

describe('randomInt', () => {
  it('stays in range and covers every value', () => {
    const seen = new Set<number>()
    for (let i = 0; i < 2000; i++) {
      const n = randomInt(7)
      assert.ok(Number.isInteger(n) && n >= 0 && n < 7)
      seen.add(n)
    }
    assert.equal(seen.size, 7)
  })

  it('is roughly uniform (no gross bias)', () => {
    const samples = 100_000
    const counts = new Array<number>(10).fill(0)
    for (let i = 0; i < samples; i++) counts[randomInt(10)]++
    const expected = samples / 10
    for (const c of counts) assert.ok(Math.abs(c - expected) < expected * 0.1, `${counts}`)
  })

  it('rejects invalid bounds', () => {
    for (const max of [0, -1, 1.5, 2 ** 32 + 1, Number.NaN]) {
      assert.throws(() => randomInt(max), RangeError)
    }
  })
})

describe('randomItem', () => {
  it('picks only from the given items', () => {
    for (let i = 0; i < 100; i++) assert.ok('abc'.includes(randomItem('abc')))
  })
})

describe('shuffle', () => {
  const items = Array.from({ length: 20 }, (_, i) => i)

  it('returns a permutation and leaves the input untouched', () => {
    const copy = [...items]
    const shuffled = shuffle(items)
    assert.deepEqual(items, copy)
    assert.deepEqual([...shuffled].sort((a, b) => a - b), items)
  })

  it('moves every element to other positions over many runs', () => {
    const firstPositions = new Set(Array.from({ length: 500 }, () => shuffle(items)[0]))
    assert.equal(firstPositions.size, items.length)
  })
})
