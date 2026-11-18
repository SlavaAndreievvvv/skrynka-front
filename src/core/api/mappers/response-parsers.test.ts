import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { UnexpectedResponseError } from '../errors/unexpected-response-error.ts'
import {
  parseAccessToken,
  parseEntries,
  parseEntry,
  parseKdfParams,
} from './response-parsers.ts'

const PATH = '/test'
const ENTRY = {
  id: '6f1c2c0e-1b7d-4c41-9a51-3f3a5a2b9c10',
  iv: 'AAAAAAAAAAAAAAAA',
  ciphertext: 'AAAA',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

const rejectsShape = (parse: () => unknown) =>
  assert.throws(parse, (error: unknown) => {
    assert.ok(error instanceof UnexpectedResponseError)
    assert.equal(error.path, PATH)
    return true
  })

describe('response parsers', () => {
  it('parseAccessToken accepts a non-empty string token only', () => {
    assert.equal(parseAccessToken({ accessToken: 'jwt' }, PATH), 'jwt')
    for (const body of [null, 'jwt', {}, { accessToken: '' }, { accessToken: 1 }]) {
      rejectsShape(() => parseAccessToken(body, PATH))
    }
  })

  it('parseKdfParams keeps only the two KDF fields', () => {
    const params = parseKdfParams({ kdfSalt: 's', kdfIterations: 600000, extra: 1 }, PATH)
    assert.deepEqual(params, { kdfSalt: 's', kdfIterations: 600000 })
    rejectsShape(() => parseKdfParams({ kdfSalt: 's', kdfIterations: '600000' }, PATH))
    rejectsShape(() => parseKdfParams({ kdfIterations: 600000 }, PATH))
  })

  it('parseEntry copies the contract fields and drops anything else', () => {
    assert.deepEqual(parseEntry({ ...ENTRY, userId: 'leak' }, PATH), ENTRY)
    rejectsShape(() => parseEntry({ ...ENTRY, iv: 12 }, PATH))
  })

  it('parseEntries requires an array of valid entries', () => {
    assert.deepEqual(parseEntries([ENTRY], PATH), [ENTRY])
    rejectsShape(() => parseEntries({ entries: [ENTRY] }, PATH))
    rejectsShape(() => parseEntries([ENTRY, { id: 1 }], PATH))
  })
})
