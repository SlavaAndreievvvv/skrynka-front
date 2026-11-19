import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildBackup, serializeBackup } from '../entities/vaultBackup.ts'
import { InvalidBackupError } from '../errors/backupErrors.ts'
import { parseBackup } from './backupMapper.ts'

const RECORD = {
  id: '6f1c2c0e-1b7d-4c41-9a51-3f3a5a2b9c10',
  iv: 'AAAAAAAAAAAAAAAA',
  ciphertext: 'AAAA',
  createdAt: '2026-11-01T00:00:00.000Z',
  updatedAt: '2026-11-02T00:00:00.000Z',
}

const BACKUP = buildBackup({
  email: 'user@example.com',
  kdf: { kdfSalt: 'AAECAwQFBgcICQoLDA0ODw==', kdfIterations: 600_000 },
  entryRecords: [RECORD],
  exportedAt: new Date('2026-11-18T10:00:00.000Z'),
})

function withChanges(changes: Record<string, unknown>): string {
  return JSON.stringify({ ...BACKUP, ...changes })
}

const rejectsWith = (text: string, problem: string) =>
  assert.throws(() => parseBackup(text), (error: unknown) => {
    assert.ok(error instanceof InvalidBackupError)
    assert.equal(error.problem, problem)
    return true
  })

describe('parseBackup', () => {
  it('reads back exactly what the export wrote', () => {
    assert.deepEqual(parseBackup(serializeBackup(BACKUP)), BACKUP)
  })

  it('drops unknown fields', () => {
    const parsed = parseBackup(withChanges({ extra: 'x', entries: [{ ...RECORD, userId: 'u' }] }))
    assert.deepEqual(parsed, BACKUP)
  })

  it('not JSON → not-json', () => {
    rejectsWith('{"app": "skrynka", ', 'not-json')
    rejectsWith('', 'not-json')
  })

  it('JSON that is not a Skrynka backup → not-skrynka', () => {
    rejectsWith('[]', 'not-skrynka')
    rejectsWith('"text"', 'not-skrynka')
    rejectsWith(withChanges({ app: 'other-app' }), 'not-skrynka')
  })

  it('another format version, KDF or cipher → unsupported-version', () => {
    rejectsWith(withChanges({ version: 2 }), 'unsupported-version')
    rejectsWith(withChanges({ cipher: 'ChaCha20-Poly1305' }), 'unsupported-version')
    rejectsWith(withChanges({ kdf: { ...BACKUP.kdf, algorithm: 'Argon2id' } }), 'unsupported-version')
  })

  it('a broken structure → malformed', () => {
    const broken: Record<string, unknown>[] = [
      { entries: 'not an array' },
      { entries: [{ ...RECORD, iv: 12 }] },
      { entries: [null] },
      { kdf: null },
      { kdf: { ...BACKUP.kdf, iterations: '600000' } },
      { kdf: { ...BACKUP.kdf, salt: undefined } },
      { email: undefined },
      { exportedAt: 1 },
    ]
    for (const changes of broken) rejectsWith(withChanges(changes), 'malformed')
  })
})
