import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { CHARSET_NAMES, CHARSETS, type CharsetName } from '../entities/charsets.ts'
import {
  DEFAULT_PASSWORD_OPTIONS,
  type PasswordOptions,
} from '../entities/password-options.ts'
import { generatePassword } from './generate-password.ts'

const onlyCharset = (name: CharsetName, length = 64): PasswordOptions => ({
  length,
  lower: false,
  upper: false,
  digits: false,
  symbols: false,
  [name]: true,
})

const hasCharFrom = (password: string, charset: string) =>
  [...password].some((c) => charset.includes(c))

describe('generatePassword', () => {
  it('defaults to 20 chars with every character set', () => {
    for (let i = 0; i < 200; i++) {
      const password = generatePassword()
      assert.equal(password.length, DEFAULT_PASSWORD_OPTIONS.length)
      for (const charset of Object.values(CHARSETS)) assert.ok(hasCharFrom(password, charset))
    }
  })

  it('uses only the enabled sets', () => {
    for (const name of CHARSET_NAMES) {
      const password = generatePassword(onlyCharset(name))
      assert.ok([...password].every((c) => CHARSETS[name].includes(c)), `${name}: ${password}`)
    }
  })

  it('guarantees every enabled set even at the minimum length', () => {
    for (let i = 0; i < 500; i++) {
      const password = generatePassword({ ...DEFAULT_PASSWORD_OPTIONS, length: 8 })
      for (const charset of Object.values(CHARSETS)) {
        assert.ok(hasCharFrom(password, charset), password)
      }
    }
  })

  it('produces distinct passwords', () => {
    const passwords = new Set(Array.from({ length: 1000 }, () => generatePassword()))
    assert.equal(passwords.size, 1000)
  })

  it('rejects invalid options', () => {
    const noCharsets = { ...onlyCharset('lower'), lower: false }
    assert.throws(() => generatePassword(noCharsets), RangeError)
    for (const length of [7, 129, 12.5]) {
      assert.throws(() => generatePassword({ ...DEFAULT_PASSWORD_OPTIONS, length }), RangeError)
    }
  })
})
