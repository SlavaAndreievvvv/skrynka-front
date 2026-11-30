import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { UnreadableEntryError } from '../errors/vaultErrors.ts'
import { parseEntryData, readPreservedFields, toEntryPlaintext, toVaultEntry } from './entryMapper.ts'

const ENTRY_DATA = { name: 'Gmail', label: 'password', value: 's3cret' }

describe('parseEntryData', () => {
  it('accepts a valid shape, with or without a note, and drops unknown fields', () => {
    assert.deepEqual(parseEntryData(ENTRY_DATA), ENTRY_DATA)
    assert.deepEqual(parseEntryData({ ...ENTRY_DATA, note: 'n' }), { ...ENTRY_DATA, note: 'n' })
    assert.deepEqual(parseEntryData({ ...ENTRY_DATA, extra: true }), ENTRY_DATA)
  })

  it('reads custom fields; a malformed row makes the entry unreadable', () => {
    const fields = [{ name: 'CVV', value: '123', isSecret: true }]
    assert.deepEqual(parseEntryData({ ...ENTRY_DATA, fields }), { ...ENTRY_DATA, fields })
    for (const malformed of [
      'CVV=123',
      [{ name: 'CVV', value: 123, isSecret: true }],
      [{ name: 'CVV', value: '123', isSecret: 'yes' }],
      [null],
    ]) {
      assert.throws(() => parseEntryData({ ...ENTRY_DATA, fields: malformed }), UnreadableEntryError, JSON.stringify(malformed))
    }
  })

  it('a field without isSecret is secret; unknown field properties are kept in extra', () => {
    const [field] = parseEntryData({ ...ENTRY_DATA, fields: [{ name: 'OTP', value: 'JBSW', kind: 'totp' }] }).fields ?? []
    assert.deepEqual(field, { name: 'OTP', value: 'JBSW', isSecret: true, extra: { kind: 'totp' } })
  })

  it('toEntryPlaintext flattens field extra back and puts known fields over preserved ones', () => {
    const fields = [{ name: 'OTP', value: 'JBSW', isSecret: true, extra: { kind: 'totp', name: 'ignored' } }]
    assert.deepEqual(toEntryPlaintext({ ...ENTRY_DATA, fields }, { folder: 'Work', name: 'ignored' }), {
      folder: 'Work',
      ...ENTRY_DATA,
      fields: [{ kind: 'totp', name: 'OTP', value: 'JBSW', isSecret: true }],
    })
  })

  it('reads username and website when present (older entries have none)', () => {
    const withLogin = { ...ENTRY_DATA, username: 'me', url: 'github.com' }
    assert.deepEqual(parseEntryData(withLogin), withLogin)
  })

  it('rejects anything that is not an entry', () => {
    for (const decrypted of [
      null,
      'Gmail',
      [ENTRY_DATA],
      { ...ENTRY_DATA, name: 1 },
      { label: 'password', value: 's3cret' },
      { ...ENTRY_DATA, note: 42 },
      { ...ENTRY_DATA, username: ['me'] },
      { ...ENTRY_DATA, url: { href: 'x' } },
    ]) {
      assert.throws(() => parseEntryData(decrypted), UnreadableEntryError, JSON.stringify(decrypted))
    }
  })
})

describe('readPreservedFields', () => {
  it('keeps only the fields this version does not know', () => {
    const decrypted = { ...ENTRY_DATA, note: 'n', username: 'me', fields: [], totp: 'JBSWY3DP', folders: [{ name: 'x' }] }
    assert.deepEqual(readPreservedFields(decrypted), { totp: 'JBSWY3DP', folders: [{ name: 'x' }] })
    assert.deepEqual(readPreservedFields(ENTRY_DATA), {})
  })
})

describe('toVaultEntry', () => {
  it('combines record metadata with the decrypted fields', () => {
    const record = {
      id: 'id-1',
      iv: 'AAAAAAAAAAAAAAAA',
      ciphertext: 'X',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    }
    assert.deepEqual(toVaultEntry(record, ENTRY_DATA), {
      id: 'id-1',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
      ...ENTRY_DATA,
    })
  })
})
