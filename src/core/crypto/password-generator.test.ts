import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  CHARSETS,
  DEFAULT_PASSWORD_OPTIONS,
  generatePassword,
  type PasswordOptions,
} from './password-generator.ts'
import { randomInt } from './random.ts'

const only = (set: keyof typeof CHARSETS, length = 16): PasswordOptions => ({
  length,
  lower: false,
  upper: false,
  digits: false,
  symbols: false,
  [set]: true,
})

const containsAny = (s: string, chars: string) => [...s].some((c) => chars.includes(c))

describe('generatePassword', () => {
  it('defaults to 20 chars with every character class', () => {
    for (let i = 0; i < 200; i++) {
      const pw = generatePassword()
      assert.equal(pw.length, DEFAULT_PASSWORD_OPTIONS.length)
      for (const chars of Object.values(CHARSETS)) assert.ok(containsAny(pw, chars))
    }
  })

  it('uses only enabled sets', () => {
    for (const set of Object.keys(CHARSETS) as (keyof typeof CHARSETS)[]) {
      const pw = generatePassword(only(set, 64))
      assert.ok([...pw].every((c) => CHARSETS[set].includes(c)), `${set}: ${pw}`)
    }
  })

  it('guarantees each enabled set even at the minimum length', () => {
    for (let i = 0; i < 500; i++) {
      const pw = generatePassword({ ...DEFAULT_PASSWORD_OPTIONS, length: 8 })
      for (const chars of Object.values(CHARSETS)) assert.ok(containsAny(pw, chars), pw)
    }
  })

  it('produces distinct passwords', () => {
    const set = new Set(Array.from({ length: 1000 }, () => generatePassword()))
    assert.equal(set.size, 1000)
  })

  it('rejects invalid options', () => {
    const none = { ...only('lower'), lower: false }
    assert.throws(() => generatePassword(none), RangeError)
    for (const length of [7, 129, 12.5]) {
      assert.throws(() => generatePassword({ ...DEFAULT_PASSWORD_OPTIONS, length }), RangeError)
    }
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
    const counts = new Array<number>(10).fill(0)
    const samples = 100_000
    for (let i = 0; i < samples; i++) counts[randomInt(10)]++
    for (const c of counts) assert.ok(Math.abs(c - samples / 10) < samples / 10 * 0.1, `${counts}`)
  })

  it('rejects invalid bounds', () => {
    for (const max of [0, -1, 1.5, 2 ** 32 + 1]) assert.throws(() => randomInt(max), RangeError)
  })
})
