/**
 * Full client flow against a RUNNING skrynka-back (npm run start:dev + Docker DB).
 * Run: npm run test:integration   (skipped when the backend is not reachable)
 * Base URL: SKRYNKA_API_URL, default http://127.0.0.1:3000/api
 * CI sets SKRYNKA_REQUIRE_BACKEND=1: an unreachable backend then FAILS the
 * run instead of skipping it, so a broken backend can never look green.
 *
 * There is no delete-account endpoint, so each run leaves one user
 * `it-…@example.test` in the dev DB (cleanup command in CLAUDE.md).
 */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  createApiClient,
  HTTP_STATUS,
  SessionExpiredError,
  type EntryRecord,
} from '#core/api/index.ts'
import { AccountExistsError, createSession, InvalidCredentialsError } from '#core/session/index.ts'
import { BackupPasswordError, createVault, EntryNotFoundError } from '#core/vault/index.ts'
import { createCookieJarFetch } from './cookieJarFetch.ts'
import { createRequestProbe } from './requestProbe.ts'
import { TEST_FIELD_NAMES } from '#core/vault/testing/templateFieldNames.ts'

const getTemplateFieldNames = () => TEST_FIELD_NAMES

const BASE_URL = process.env.SKRYNKA_API_URL ?? 'http://127.0.0.1:3000/api'

async function isBackendUp(): Promise<boolean> {
  try {
    await fetch(`${BASE_URL}/entries`)
    return true
  } catch {
    return false
  }
}

const backendUp = await isBackendUp()
const isBackendRequired = process.env.SKRYNKA_REQUIRE_BACKEND === '1'

if (isBackendRequired && !backendUp) {
  throw new Error(`SKRYNKA_REQUIRE_BACKEND=1 but the backend is not reachable at ${BASE_URL}`)
}

describe('full flow against a running backend', {
  skip: backendUp ? false : `backend not reachable at ${BASE_URL}`,
}, () => {
  const cookies = createCookieJarFetch()
  const probe = createRequestProbe(cookies.fetch)
  const api = createApiClient({ fetch: probe.fetch, baseUrl: BASE_URL })
  const session = createSession(api)

  const email = `it-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 6)}@example.test`
  const password = 'integration master password'
  const newPassword = 'integration NEW master password'
  const secret = { name: 'Пошта', label: 'password', value: 's3cr3t — 🔐', note: 'it' }
  let entry: EntryRecord

  const decryptAll = async () =>
    Promise.all((await api.entries.list()).map((entryRecord) => session.decrypt(entryRecord)))

  it('register unlocks the vault and sets the refresh cookie', async () => {
    await session.register(email, password)
    assert.equal(session.getSnapshot().status, 'unlocked')
    assert.equal(cookies.hasCookie('skrynka_rt'), true)
  })

  it('stores an encrypted entry and reads it back', async () => {
    entry = await api.entries.create(await session.encrypt(secret))
    assert.doesNotMatch(JSON.stringify(entry), /s3cr3t/)
    assert.deepEqual(await decryptAll(), [secret])
  })

  it('an expired access token is refreshed ONCE for parallel requests', async () => {
    const before = probe.countRefreshCalls()
    probe.spoilNextAccessTokens(3)
    const lists = await Promise.all([api.entries.list(), api.entries.list(), api.entries.list()])
    assert.deepEqual(lists.map((l) => l.length), [1, 1, 1])
    assert.equal(probe.countRefreshCalls() - before, 1)
  })

  it('updates the entry with a fresh IV', async () => {
    const updated = await api.entries.update(
      entry.id,
      await session.encrypt({ ...secret, note: 'v2' }),
    )
    assert.notEqual(updated.iv, entry.iv)
    assert.deepEqual(await decryptAll(), [{ ...secret, note: 'v2' }])
  })

  it('lock revokes the session on the server', async () => {
    await session.lock()
    assert.equal(session.getSnapshot().status, 'locked')
    assert.equal(cookies.hasCookie('skrynka_rt'), false)
    await assert.rejects(api.entries.list(), SessionExpiredError)
  })

  it('a wrong password is rejected; the right one decrypts the data again', async () => {
    await assert.rejects(session.unlock(email, 'wrong master password'), InvalidCredentialsError)
    assert.equal(session.getSnapshot().status, 'locked')

    await session.unlock(` ${email.toUpperCase()} `, password)
    assert.deepEqual(await decryptAll(), [{ ...secret, note: 'v2' }])
  })

  it('removes the entry; a second remove → not-found', async () => {
    await api.entries.remove(entry.id)
    await assert.rejects(api.entries.remove(entry.id), { name: 'ApiError', status: HTTP_STATUS.NOT_FOUND })
    assert.deepEqual(await api.entries.list(), [])
  })

  it('vault: create → load → update → export → remove, with no plaintext on the wire', async () => {
    const vault = createVault({ api, session, getTemplateFieldNames })
    const draft = { name: 'VAULT-NAME', label: 'api-key', fields: [{ name: 'Key', value: 'VAULT-SECRET 🔑' }], note: 'VAULT-NOTE' }

    const created = await vault.create(draft)
    const updated = await vault.update(created.id, { ...draft, note: 'VAULT-NOTE-v2' })
    const { entries, unreadableCount } = await vault.load()
    assert.deepEqual(entries, [updated])
    assert.equal(unreadableCount, 0)

    const backup = await vault.exportBackup()
    assert.equal(backup.entries.length, 1)
    assert.equal(backup.email, email)
    assert.doesNotMatch(JSON.stringify(backup), /VAULT-/)
    assert.doesNotMatch(JSON.stringify(await api.entries.list()), /VAULT-/)

    await vault.remove(created.id)
    await assert.rejects(vault.remove(created.id), EntryNotFoundError)
  })

  it('master-password change: data re-encrypted, old password and other devices stop working', async () => {
    const vault = createVault({ api, session, getTemplateFieldNames })
    const created = await vault.create({ name: 'PW-NAME', label: 'password', fields: [{ name: 'Пароль', value: 'PW-SECRET 🔐' }] })

    const otherApi = createApiClient({ fetch: createCookieJarFetch().fetch, baseUrl: BASE_URL })
    const otherDevice = createSession(otherApi)
    await otherDevice.unlock(email, password)

    await session.changeMasterPassword(password, newPassword)

    // This tab goes on with the new key; nothing was lost.
    const { entries, unreadableCount } = await vault.load()
    assert.deepEqual(entries.map((entry) => entry.fields[0]?.value), ['PW-SECRET 🔐'])
    assert.equal(unreadableCount, 0)

    // The other device still holds the old key: its next request ends its session.
    await assert.rejects(otherApi.entries.list(), SessionExpiredError)
    assert.equal(otherDevice.getSnapshot().status, 'locked')

    // Only the new password opens the vault now.
    const freshDevice = createSession(createApiClient({ fetch: createCookieJarFetch().fetch, baseUrl: BASE_URL }))
    await assert.rejects(freshDevice.unlock(email, password), InvalidCredentialsError)
    await freshDevice.unlock(email, newPassword)
    await freshDevice.lock()

    await vault.remove(created.id)
  })

  it('backup import: restores deleted entries; a backup from before a password change opens with the old password', async () => {
    const latestPassword = 'integration LATEST master password'
    const vault = createVault({ api, session, getTemplateFieldNames })
    const created = await vault.create({ name: 'BK-NAME', label: 'token', fields: [{ name: 'Token', value: 'BK-SECRET 🔑' }], note: 'BK-NOTE' })
    const backup = await vault.exportBackup()

    // Same key: no password needed; a deleted entry comes back, a second import adds nothing.
    await vault.remove(created.id)
    assert.equal(vault.isBackupPasswordNeeded(backup), false)
    assert.equal(await vault.importBackup(await vault.prepareImport(backup, null)), 1)
    assert.equal((await vault.prepareImport(backup, null)).duplicateCount, 1)
    const [restored] = (await vault.load()).entries
    assert.deepEqual(
      { name: restored.name, label: restored.label, fields: restored.fields, note: restored.note },
      { name: 'BK-NAME', label: 'token', fields: [{ name: 'Token', value: 'BK-SECRET 🔑' }], note: 'BK-NOTE' },
    )

    // After a password change the old backup needs the password it was made with.
    await session.changeMasterPassword(newPassword, latestPassword)
    await vault.remove(restored.id)
    assert.equal(vault.isBackupPasswordNeeded(backup), true)
    await assert.rejects(vault.prepareImport(backup, 'not the right one'), BackupPasswordError)
    const plan = await vault.prepareImport(backup, newPassword)
    assert.doesNotMatch(JSON.stringify(plan), /BK-/)
    assert.equal(await vault.importBackup(plan), 1)
    const { entries, unreadableCount } = await vault.load()
    assert.deepEqual(entries.map((entry) => entry.fields[0]?.value), ['BK-SECRET 🔑'])
    assert.equal(unreadableCount, 0)

    await vault.remove(entries[0].id)
  })

  it('registering the same email again → conflict, session unaffected', async () => {
    const other = createSession(createApiClient({ fetch: createCookieJarFetch().fetch, baseUrl: BASE_URL }))
    await assert.rejects(other.register(email, password), AccountExistsError)
    assert.equal(session.getSnapshot().status, 'unlocked')
    await session.lock()
  })
})
