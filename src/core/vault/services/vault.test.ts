import assert from 'node:assert/strict'
import { before, describe, it } from 'node:test'
import { VECTOR_V1 as V } from '#core/crypto/testing/vectorV1.ts'
import { createSession, SessionLockedError, type Session } from '#core/session/index.ts'
import { createFakeSessionApi } from '#core/session/testing/fakeSessionApi.ts'
import { InvalidEntryError } from '../errors/invalidEntryError.ts'
import { EntryNotFoundError, EntryTooLargeError, TooManyRequestsError } from '../errors/vaultErrors.ts'
import { createFakeVaultApi } from '../testing/fakeVaultApi.ts'
import { TEST_FIELD_NAMES } from '../testing/templateFieldNames.ts'
import { createVault } from './vault.ts'

const EMAIL = 'user@example.com'
const EXPORTED_AT = new Date('2026-11-18T10:00:00.000Z')
const SECRET_DRAFT = {
  name: 'PLAIN-NAME',
  label: 'password',
  fields: [{ name: 'PLAIN-FIELD', value: 'PLAIN-VALUE-🔐' }],
  note: 'PLAIN-NOTE',
}
const getTemplateFieldNames = () => TEST_FIELD_NAMES
/** Every saved entry carries `value: ''` for readers of the previous format. */
const stored = (plaintext: object) => ({ ...plaintext, value: '' })

describe('createVault', () => {
  let session: Session

  // One unlock for the whole file: 600k PBKDF2 iterations are slow.
  before(async () => {
    session = createSession(createFakeSessionApi().api)
    await session.unlock(EMAIL, V.password)
  })

  function setup() {
    const fakeApi = createFakeVaultApi()
    const vault = createVault({ api: fakeApi.api, session, getTemplateFieldNames, now: () => EXPORTED_AT })
    return { vault, fakeApi }
  }

  it('create encrypts the draft: no plaintext ever reaches the API', async () => {
    const { vault, fakeApi } = setup()
    const entry = await vault.create(SECRET_DRAFT)

    assert.equal(entry.name, 'PLAIN-NAME')
    assert.equal(fakeApi.receivedPayloads.length, 1)
    assert.doesNotMatch(JSON.stringify([...fakeApi.records.values()]), /PLAIN-/)
    assert.deepEqual(await session.decrypt(fakeApi.receivedPayloads[0]), stored(SECRET_DRAFT))
  })

  it('load decrypts every entry', async () => {
    const { vault } = setup()
    const created = await vault.create(SECRET_DRAFT)
    const { entries, unreadableCount } = await vault.load()
    assert.deepEqual(entries, [created])
    assert.equal(unreadableCount, 0)
  })

  it('an unreadable entry does not prevent the vault from opening', async () => {
    const { vault, fakeApi } = setup()
    await vault.create(SECRET_DRAFT)
    const tampered = { id: 'tampered', iv: V.entry.iv, ciphertext: 'AAAA', createdAt: '', updatedAt: '' }
    fakeApi.records.set(tampered.id, tampered)

    const { entries, unreadableCount } = await vault.load()
    assert.equal(entries.length, 1)
    assert.equal(unreadableCount, 1)
  })

  it('update re-encrypts with a fresh IV; unknown id → EntryNotFoundError', async () => {
    const { vault, fakeApi } = setup()
    const created = await vault.create(SECRET_DRAFT)
    const updated = await vault.update(created.id, { ...SECRET_DRAFT, note: 'v2' })

    assert.equal(updated.note, 'v2')
    const [first, second] = fakeApi.receivedPayloads
    assert.notEqual(first.iv, second.iv)
    await assert.rejects(vault.update('missing', SECRET_DRAFT), EntryNotFoundError)
  })

  it('an edit keeps fields saved by a newer version, but a cleared known field stays cleared', async () => {
    const { vault, fakeApi } = setup()
    const newerPlaintext = { ...SECRET_DRAFT, url: 'old.example.com', totp: 'JBSWY3DP' }
    const payload = await session.encrypt(newerPlaintext)
    fakeApi.records.set('newer', { id: 'newer', ...payload, createdAt: '', updatedAt: '' })

    const { entries } = await vault.load()
    const [loaded] = entries
    assert.deepEqual(loaded.preservedFields, { totp: 'JBSWY3DP' })
    const updated = await vault.update(loaded.id, { ...SECRET_DRAFT, url: '' }, loaded.preservedFields)

    const storedRecord = fakeApi.records.get('newer')
    assert.ok(storedRecord)
    assert.deepEqual(await session.decrypt(storedRecord), stored({ ...SECRET_DRAFT, totp: 'JBSWY3DP' }))
    assert.deepEqual(updated.preservedFields, { totp: 'JBSWY3DP' })
  })

  it('an edit keeps properties a newer version added to a custom field', async () => {
    const { vault, fakeApi } = setup()
    const fields = [{ name: 'OTP', value: 'JBSW', kind: 'totp' }]
    const payload = await session.encrypt({ ...SECRET_DRAFT, fields })
    fakeApi.records.set('newer-field', { id: 'newer-field', ...payload, createdAt: '', updatedAt: '' })

    const [loaded] = (await vault.load()).entries
    assert.ok(loaded)
    await vault.update(loaded.id, { ...loaded, note: 'edited' }, loaded.preservedFields)
    const storedRecord = fakeApi.records.get('newer-field')
    assert.ok(storedRecord)
    assert.deepEqual(await session.decrypt(storedRecord), stored({ ...SECRET_DRAFT, note: 'edited', fields }))
  })

  it('an entry of the pre-fields format loads with its username and value as fields', async () => {
    const { vault, fakeApi } = setup()
    const payload = await session.encrypt({ name: 'Old', label: 'password', username: 'me', value: 's3cret' })
    fakeApi.records.set('old', { id: 'old', ...payload, createdAt: '', updatedAt: '' })
    const [loaded] = (await vault.load()).entries
    assert.deepEqual(loaded?.fields, [
      { name: 'Логін', value: 'me' },
      { name: 'Пароль', value: 's3cret' },
    ])
  })

  it('remove deletes; a second remove → EntryNotFoundError', async () => {
    const { vault, fakeApi } = setup()
    const created = await vault.create(SECRET_DRAFT)
    await vault.remove(created.id)
    assert.equal(fakeApi.records.size, 0)
    await assert.rejects(vault.remove(created.id), EntryNotFoundError)
  })

  it('invalid and oversized drafts are rejected before anything is sent', async () => {
    const { vault, fakeApi } = setup()
    await assert.rejects(vault.create({ ...SECRET_DRAFT, name: ' ' }), InvalidEntryError)

    // Control characters become 6-byte "\u0001" escapes in JSON: within the
    // field limits, yet far beyond the server's ciphertext limit.
    const escapeHeavy = { ...SECRET_DRAFT, fields: [{ name: 'Key', value: '\u0001'.repeat(10_000) }], note: '\u0001'.repeat(5_000) }
    await assert.rejects(vault.create(escapeHeavy), EntryTooLargeError)
    assert.equal(fakeApi.receivedPayloads.length, 0)
  })

  it('maps API statuses to domain errors', async () => {
    const { vault, fakeApi } = setup()
    fakeApi.failNextRequestWith(429)
    await assert.rejects(vault.load(), TooManyRequestsError)
  })

  it('exportBackup: fresh ciphertext + KDF metadata, no plaintext', async () => {
    const { vault } = setup()
    await vault.create(SECRET_DRAFT)
    const backup = await vault.exportBackup()

    assert.equal(backup.email, EMAIL)
    assert.equal(backup.exportedAt, EXPORTED_AT.toISOString())
    assert.deepEqual(backup.kdf, { algorithm: 'PBKDF2-SHA256', salt: V.kdfSalt, iterations: V.kdfIterations })
    assert.equal(backup.entries.length, 1)
    assert.doesNotMatch(JSON.stringify(backup), /PLAIN-/)
  })

  it('a locked session cannot read, write or export', async () => {
    const lockedSession = createSession(createFakeSessionApi().api)
    const fakeApi = createFakeVaultApi()
    const vault = createVault({ api: fakeApi.api, session: lockedSession, getTemplateFieldNames })
    fakeApi.records.set('x', { id: 'x', ...V.entry, createdAt: '', updatedAt: '' })

    await assert.rejects(vault.load(), SessionLockedError)
    await assert.rejects(vault.create(SECRET_DRAFT), SessionLockedError)
    await assert.rejects(vault.exportBackup(), SessionLockedError)
  })
})
