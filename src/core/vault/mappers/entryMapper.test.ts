import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { UnreadableEntryError } from '../errors/vaultErrors.ts'
import { TEST_FIELD_NAMES } from '../testing/templateFieldNames.ts'
import { parseEntryData, readPreservedFields, toEntryPlaintext, toVaultEntry } from './entryMapper.ts'


const ENTRY_DATA = { name: 'Gmail', label: 'password', fields: [{ name: 'Пароль', value: 's3cret' }] }
const parse = (decrypted: unknown) => parseEntryData(decrypted, TEST_FIELD_NAMES)

describe('parseEntryData', () => {
  it('accepts a valid shape, with or without website and note, and drops unknown top-level fields', () => {
    assert.deepEqual(parse(ENTRY_DATA), ENTRY_DATA)
    assert.deepEqual(parse({ ...ENTRY_DATA, url: 'github.com', note: 'n' }), { ...ENTRY_DATA, url: 'github.com', note: 'n' })
    assert.deepEqual(parse({ ...ENTRY_DATA, extra: true }), ENTRY_DATA)
  })

  it('reads the pre-fields format: username and value become the first fields, named by type (an old backup)', () => {
    const legacy = { name: 'Gmail', label: 'password', username: 'me@example.com', value: 's3cret', note: 'n' }
    assert.deepEqual(parse(legacy), {
      name: 'Gmail',
      label: 'password',
      note: 'n',
      fields: [
        { name: 'Логін', value: 'me@example.com' },
        { name: 'Пароль', value: 's3cret' },
      ],
    })
    assert.equal(parse({ name: 'Key', label: 'ssh-key', value: 'k' }).fields[0]?.name, 'Приватний ключ')
    assert.equal(parse({ name: 'API', label: 'api-key', value: 'k' }).fields[0]?.name, 'Значення')
    assert.deepEqual(parse({ name: 'Env', label: 'env', value: '', fields: [{ name: 'A', value: '1' }] }).fields, [
      { name: 'A', value: '1' },
    ])
  })

  it('a malformed field makes the entry unreadable', () => {
    for (const malformed of ['CVV=123', [{ name: 'CVV', value: 123 }], [{ value: '123' }], [null]]) {
      assert.throws(() => parse({ ...ENTRY_DATA, fields: malformed }), UnreadableEntryError, JSON.stringify(malformed))
    }
  })

  it('unknown field properties are kept in extra; the old isSecret flag is dropped (every field is secret)', () => {
    const [field] = parse({ ...ENTRY_DATA, fields: [{ name: 'OTP', value: 'JBSW', isSecret: false, kind: 'totp' }] }).fields
    assert.deepEqual(field, { name: 'OTP', value: 'JBSW', extra: { kind: 'totp' } })
  })

  it('rejects anything that is not an entry', () => {
    for (const decrypted of [
      null,
      'Gmail',
      [ENTRY_DATA],
      { ...ENTRY_DATA, name: 1 },
      { label: 'password', fields: [] },
      { ...ENTRY_DATA, note: 42 },
      { ...ENTRY_DATA, value: ['legacy'] },
      { ...ENTRY_DATA, url: { href: 'x' } },
    ]) {
      assert.throws(() => parse(decrypted), UnreadableEntryError, JSON.stringify(decrypted))
    }
  })
})

describe('toEntryPlaintext', () => {
  it('flattens field extra back and puts known fields over preserved ones', () => {
    const fields = [{ name: 'OTP', value: 'JBSW', extra: { kind: 'totp', name: 'ignored' } }]
    assert.deepEqual(toEntryPlaintext({ ...ENTRY_DATA, fields }, { folder: 'Work', name: 'ignored' }), {
      folder: 'Work',
      ...ENTRY_DATA,
      value: '',
      fields: [{ kind: 'totp', name: 'OTP', value: 'JBSW' }],
    })
  })

  it('writes an empty value, so a reader of the previous format still parses the entry; it reads back the same', () => {
    const plaintext = toEntryPlaintext(ENTRY_DATA)
    assert.equal(plaintext.value, '')
    assert.deepEqual(parse(plaintext), ENTRY_DATA)
  })
})

describe('readPreservedFields', () => {
  it('keeps only the fields this version does not know (old value / username are known, not preserved)', () => {
    const decrypted = { ...ENTRY_DATA, note: 'n', value: 'old', username: 'me', totp: 'JBSWY3DP', folders: [{ name: 'x' }] }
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
