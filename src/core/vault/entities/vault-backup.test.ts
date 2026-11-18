import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { buildBackup, buildBackupFileName, serializeBackup } from './vault-backup.ts'

const EXPORTED_AT = new Date('2026-11-18T10:20:30.000Z')
const ENTRY_RECORD = {
  id: '6f1c2c0e-1b7d-4c41-9a51-3f3a5a2b9c10',
  iv: 'AAAAAAAAAAAAAAAA',
  ciphertext: 'CIPHERTEXT==',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
}

describe('buildBackup', () => {
  const backup = buildBackup({
    email: 'user@example.com',
    kdf: { kdfSalt: 'AAECAwQFBgcICQoLDA0ODw==', kdfIterations: 600_000 },
    entryRecords: [{ ...ENTRY_RECORD, userId: 'must-not-leak' } as typeof ENTRY_RECORD],
    exportedAt: EXPORTED_AT,
  })

  it('matches the documented format exactly', () => {
    assert.deepEqual(backup, {
      app: 'skrynka',
      version: 1,
      exportedAt: '2026-11-18T10:20:30.000Z',
      email: 'user@example.com',
      kdf: { algorithm: 'PBKDF2-SHA256', salt: 'AAECAwQFBgcICQoLDA0ODw==', iterations: 600_000 },
      cipher: 'AES-256-GCM',
      entries: [ENTRY_RECORD],
    })
  })

  it('serializes to readable JSON that parses back unchanged', () => {
    const json = serializeBackup(backup)
    assert.match(json, /\n {2}"app": "skrynka"/)
    assert.deepEqual(JSON.parse(json), backup)
  })
})

describe('buildBackupFileName', () => {
  it('uses the UTC date', () => {
    assert.equal(buildBackupFileName(EXPORTED_AT), 'skrynka-backup-2026-11-18.json')
  })
})
