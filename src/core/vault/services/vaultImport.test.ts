import assert from 'node:assert/strict'
import { before, describe, it } from 'node:test'
import { deriveKeys, encryptJson } from '#core/crypto/index.ts'
import { VECTOR_V1 as V } from '#core/crypto/testing/vectorV1.ts'
import { createSession, type Session } from '#core/session/index.ts'
import { createFakeSessionApi } from '#core/session/testing/fakeSessionApi.ts'
import { buildBackup, type VaultBackup } from '../entities/vaultBackup.ts'
import { BackupPasswordError, InvalidBackupError, StaleImportError } from '../errors/backupErrors.ts'
import { createFakeVaultApi } from '../testing/fakeVaultApi.ts'
import { TEST_FIELD_NAMES } from '../testing/templateFieldNames.ts'
import { createVault } from './vault.ts'

const EMAIL = 'user@example.com'
const OLD_PASSWORD = 'the password before the change'
const OLD_KDF = { kdfSalt: 'ZmZmZmZmZmZmZmZmZmZmZg==', kdfIterations: 600_000 }
const DRAFTS = [
  { name: 'PLAIN-mail', label: 'password', fields: [{ name: 'Пароль', value: 'PLAIN-secret-1' }] },
  { name: 'PLAIN-github', label: 'token', fields: [{ name: 'Токен', value: 'PLAIN-secret-2' }], note: 'PLAIN-note' },
]

let recordCounter = 0
async function buildRecord(key: CryptoKey, entryData: unknown) {
  recordCounter++
  const timestamp = '2026-11-01T00:00:00.000Z'
  return { id: `record-${recordCounter}`, ...(await encryptJson(key, entryData)), createdAt: timestamp, updatedAt: timestamp }
}

describe('vault backup import', () => {
  let session: Session
  /** A backup made with another password (e.g. before a password change). */
  let oldBackup: VaultBackup

  // Slow 600k PBKDF2 derivations happen once per file.
  before(async () => {
    session = createSession(createFakeSessionApi().api)
    await session.unlock(EMAIL, V.password)
    const oldKeys = await deriveKeys(OLD_PASSWORD, OLD_KDF)
    oldBackup = buildBackup({
      email: EMAIL,
      kdf: OLD_KDF,
      entryRecords: await Promise.all(DRAFTS.map((draft) => buildRecord(oldKeys.encKey, draft))),
      exportedAt: new Date('2026-10-01T00:00:00.000Z'),
    })
  })

  function setup() {
    const fakeApi = createFakeVaultApi()
    const vault = createVault({
      api: fakeApi.api,
      session,
      getTemplateFieldNames: () => TEST_FIELD_NAMES,
    })
    return { vault, fakeApi }
  }

  async function exportDrafts(drafts: typeof DRAFTS) {
    const source = setup()
    for (const draft of drafts) await source.vault.create(draft)
    return source.vault.exportBackup()
  }

  it('keeps fields a newer version saved in the backup', async () => {
    const snapshot = session.getSnapshot()
    assert.equal(snapshot.status, 'unlocked')
    if (snapshot.status !== 'unlocked') return
    const newerPlaintext = { ...DRAFTS[0], totp: 'JBSWY3DP' }
    const record = { id: 'newer', ...(await session.encrypt(newerPlaintext)), createdAt: '', updatedAt: '' }
    const backup = buildBackup({ email: EMAIL, kdf: snapshot.kdf, entryRecords: [record], exportedAt: new Date(0) })
    const { vault, fakeApi } = setup()

    await vault.importBackup(await vault.prepareImport(backup, null))
    const [imported] = [...fakeApi.records.values()]
    assert.ok(imported)
    assert.deepEqual(await session.decrypt(imported), { ...newerPlaintext, value: '' })
  })

  it('a backup of the pre-fields format (value, username) imports as fields', async () => {
    const snapshot = session.getSnapshot()
    assert.equal(snapshot.status, 'unlocked')
    if (snapshot.status !== 'unlocked') return
    const legacyPlaintext = { name: 'Old mail', label: 'password', username: 'me', value: 'old-s3cret', note: 'n' }
    const record = { id: 'legacy', ...(await session.encrypt(legacyPlaintext)), createdAt: '', updatedAt: '' }
    const backup = buildBackup({ email: EMAIL, kdf: snapshot.kdf, entryRecords: [record], exportedAt: new Date(0) })
    const { vault, fakeApi } = setup()

    await vault.importBackup(await vault.prepareImport(backup, null))
    const [imported] = [...fakeApi.records.values()]
    assert.ok(imported)
    assert.deepEqual(await session.decrypt(imported), {
      name: 'Old mail',
      label: 'password',
      note: 'n',
      value: '',
      fields: [
        { name: 'Логін', value: 'me' },
        { name: 'Пароль', value: 'old-s3cret' },
      ],
    })
  })

  it('a backup made with the current key needs no password and restores every entry', async () => {
    const backup = await exportDrafts(DRAFTS)
    const { vault, fakeApi } = setup()

    assert.equal(vault.isBackupPasswordNeeded(backup), false)
    const plan = await vault.prepareImport(backup, null)
    assert.equal(fakeApi.receivedPayloads.length, 0, 'preparing sends nothing')
    assert.deepEqual(
      { total: plan.totalCount, new: plan.payloads.length, duplicates: plan.duplicateCount, unreadable: plan.unreadableCount },
      { total: 2, new: 2, duplicates: 0, unreadable: 0 },
    )

    assert.equal(await vault.importBackup(plan), 2)
    const { entries } = await vault.load()
    assert.deepEqual(
      entries.map(({ name, label, fields, note }) => ({ name, label, fields, note })),
      DRAFTS.map((draft) => ({ note: undefined, ...draft })),
    )
    assert.doesNotMatch(JSON.stringify(fakeApi.receivedPayloads), /PLAIN-/)
  })

  it('importing the same backup again adds nothing (duplicates are skipped)', async () => {
    const backup = await exportDrafts(DRAFTS)
    const { vault } = setup()
    await vault.importBackup(await vault.prepareImport(backup, null))

    const again = await vault.prepareImport(backup, null)
    assert.equal(again.payloads.length, 0)
    assert.equal(again.duplicateCount, 2)
    assert.equal(await vault.importBackup(again), 0)
  })

  it('a backup made with another password: asks for it, rejects a wrong one, re-encrypts with the current key', async () => {
    const { vault, fakeApi } = setup()
    assert.equal(vault.isBackupPasswordNeeded(oldBackup), true)
    await assert.rejects(vault.prepareImport(oldBackup, null), BackupPasswordError)
    await assert.rejects(vault.prepareImport(oldBackup, 'a wrong password'), BackupPasswordError)

    const plan = await vault.prepareImport(oldBackup, OLD_PASSWORD)
    await vault.importBackup(plan)
    const restored = await Promise.all(fakeApi.receivedPayloads.map((payload) => session.decrypt(payload)))
    assert.deepEqual(restored, DRAFTS.map((draft) => ({ ...draft, value: '' })))
    assert.doesNotMatch(JSON.stringify(fakeApi.receivedPayloads), /PLAIN-|the password before/)
  })

  it('counts entries that cannot be decrypted or are not valid entries, imports the rest', async () => {
    const backup = await exportDrafts(DRAFTS)
    const tampered = { ...backup.entries[0], id: 'tampered', ciphertext: 'AAAAAAAAAAAAAAAAAAAAAAAA' }
    const notAnEntry = { ...(await session.encrypt({ hello: 'world' })), id: 'shape', createdAt: '', updatedAt: '' }
    const tooLongName = { ...(await session.encrypt({ ...DRAFTS[0], name: 'x'.repeat(201) })), id: 'long', createdAt: '', updatedAt: '' }
    const { vault } = setup()

    const plan = await vault.prepareImport({ ...backup, entries: [...backup.entries, tampered, notAnEntry, tooLongName] }, null)
    assert.equal(plan.payloads.length, 2)
    assert.equal(plan.unreadableCount, 3)
  })

  it('hostile KDF params in the file → InvalidBackupError before any slow work', async () => {
    const { vault } = setup()
    for (const kdf of [
      { ...oldBackup.kdf, iterations: 1 },
      { ...oldBackup.kdf, iterations: 1e9 },
      { ...oldBackup.kdf, salt: 'AAAA' },
    ]) {
      await assert.rejects(vault.prepareImport({ ...oldBackup, kdf }, OLD_PASSWORD), InvalidBackupError)
    }
  })

  it('sends large backups in batches of at most 500 and reports progress', async () => {
    const drafts = Array.from({ length: 1_100 }, (_, index) => ({ name: `entry ${index}`, label: 'pin', value: String(index) }))
    const records = await Promise.all(drafts.map(async (draft) => ({ ...(await session.encrypt(draft)), id: draft.name, createdAt: '', updatedAt: '' })))
    const backup = { ...(await exportDrafts([])), entries: records }
    const { vault, fakeApi } = setup()

    const progress: number[] = []
    const importedCount = await vault.importBackup(await vault.prepareImport(backup, null), (count) => progress.push(count))
    assert.equal(importedCount, 1_100)
    assert.deepEqual(fakeApi.importBatches.map((batch) => batch.length), [500, 500, 100])
    assert.deepEqual(progress, [500, 1_000, 1_100])
  })

  it('a key change between checking and importing (password change) → StaleImportError, nothing sent', async () => {
    const { vault, fakeApi } = setup()
    const plan = await vault.prepareImport(await exportDrafts(DRAFTS), null)
    await assert.rejects(vault.importBackup({ ...plan, kdfSalt: OLD_KDF.kdfSalt }), StaleImportError)
    assert.equal(fakeApi.receivedPayloads.length, 0)
  })
})
