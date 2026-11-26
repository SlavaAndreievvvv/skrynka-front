import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { DecryptionError, decryptJson, deriveKeys } from '#core/crypto/index.ts'
import { VECTOR_V1 as V } from '#core/crypto/testing/vectorV1.ts'
import { AccountExistsError, InvalidCredentialsError } from '../errors/authErrors.ts'
import { InvalidCurrentPasswordError, VaultChangedError, VaultTooLargeError } from '../errors/passwordChangeErrors.ts'
import { SessionLockedError } from '../errors/sessionLockedError.ts'
import { WeakMasterPasswordError } from '../errors/weakMasterPasswordError.ts'
import { createFakeSessionApi } from '../testing/fakeSessionApi.ts'
import { createSession } from './session.ts'

const EMAIL = 'user@example.com'

function setup(options?: Parameters<typeof createFakeSessionApi>[0]) {
  const fake = createFakeSessionApi(options)
  const session = createSession(fake.api)
  let notifications = 0
  session.subscribe(() => notifications++)
  return { ...fake, session, notifications: () => notifications }
}

describe('createSession', () => {
  it('starts locked with a stable snapshot', () => {
    const { session } = setup()
    assert.deepEqual(session.getSnapshot(), { status: 'locked' })
    assert.equal(session.getSnapshot(), session.getSnapshot())
  })

  describe('unlock', () => {
    it('prelogin → derive → login with the derived authKey', async () => {
      const { session, calls, methods, notifications } = setup()
      await session.unlock('  User@Example.com ', V.password)

      assert.deepEqual(methods(), ['prelogin', 'login'])
      assert.deepEqual(calls[0].args, [EMAIL])
      assert.deepEqual(calls[1].args, [{ email: EMAIL, authKey: V.authKey }])
      assert.deepEqual(session.getSnapshot(), {
        status: 'unlocked',
        email: EMAIL,
        kdf: { kdfSalt: V.kdfSalt, kdfIterations: V.kdfIterations },
      })
      assert.equal(notifications(), 1)
    })

    it('never sends the master password to the API', async () => {
      const { session, calls } = setup()
      await session.unlock(EMAIL, V.password)
      await session.lock()
      assert.doesNotMatch(JSON.stringify(calls), /Скринька/)
    })

    it('a wrong password leaves the session locked', async () => {
      const { session, notifications } = setup()
      await assert.rejects(session.unlock(EMAIL, 'wrong password'), InvalidCredentialsError)
      assert.equal(session.getSnapshot().status, 'locked')
      assert.equal(notifications(), 0)
      await assert.rejects(session.encrypt({}), SessionLockedError)
    })

    it('refuses weakened KDF params from the server before logging in', async () => {
      const { session, methods } = setup({ kdfIterations: 1 })
      await assert.rejects(session.unlock(EMAIL, V.password), RangeError)
      assert.deepEqual(methods(), ['prelogin'])
    })

    it('lock() during unlock wins: the session stays locked and is revoked', async () => {
      let lockDuringLogin = async () => {}
      const { session, methods } = setup({ beforeLogin: () => lockDuringLogin() })
      lockDuringLogin = () => session.lock()

      await assert.rejects(session.unlock(EMAIL, V.password), SessionLockedError)
      assert.equal(session.getSnapshot().status, 'locked')
      assert.equal(methods().at(-1), 'logout')
    })
  })

  describe('encrypt / decrypt', () => {
    it('work only while unlocked and use the derived key', async () => {
      const { session } = setup()
      await session.unlock(EMAIL, V.password)

      assert.deepEqual(await session.decrypt(V.entry), V.plaintext)
      const data = { name: 'Пошта', value: 's3cret' }
      assert.deepEqual(await session.decrypt(await session.encrypt(data)), data)

      await session.lock()
      await assert.rejects(session.encrypt(data), SessionLockedError)
      await assert.rejects(session.decrypt(V.entry), SessionLockedError)
    })
  })

  describe('lock', () => {
    it('forgets the key, revokes the server session and notifies', async () => {
      const { session, methods, notifications } = setup()
      await session.unlock(EMAIL, V.password)
      await session.lock()

      assert.deepEqual(session.getSnapshot(), { status: 'locked' })
      assert.equal(methods().at(-1), 'logout')
      assert.equal(notifications(), 2)
    })

    it('when already locked, still revokes (startup cleanup) without notifying', async () => {
      const { session, methods, notifications } = setup()
      await session.lock()
      assert.deepEqual(methods(), ['logout'])
      assert.equal(notifications(), 0)
    })

    it('locks when the API reports an expired session', async () => {
      const { session, expireSession } = setup()
      await session.unlock(EMAIL, V.password)
      expireSession()
      assert.equal(session.getSnapshot().status, 'locked')
      await assert.rejects(session.encrypt({}), SessionLockedError)
    })
  })

  describe('register', () => {
    it('a taken email → AccountExistsError, session stays locked', async () => {
      const { session } = setup({ registerStatus: 409 })
      await assert.rejects(session.register(EMAIL, 'long enough password'), AccountExistsError)
      assert.equal(session.getSnapshot().status, 'locked')
    })

    it('rejects a short master password before any work', async () => {
      const { session, calls } = setup()
      await assert.rejects(session.register(EMAIL, '123456789'), WeakMasterPasswordError)
      assert.equal(calls.length, 0)
    })

    it('sends a fresh salt, 600k iterations and the matching authKey, then unlocks', async () => {
      const { session, calls } = setup()
      const password = 'a brand new master password'
      await session.register(' New@Example.com', password)

      const [request] = calls[0].args as [
        { email: string; authKey: string; kdfSalt: string; kdfIterations: number },
      ]
      assert.equal(calls[0].method, 'register')
      assert.equal(request.email, 'new@example.com')
      assert.equal(request.kdfIterations, 600_000)
      assert.match(request.kdfSalt, /^[A-Za-z0-9+/]{22}==$/)
      const expected = await deriveKeys(password, request)
      assert.equal(request.authKey, expected.authKey)
      assert.doesNotMatch(JSON.stringify(calls), /brand new master password/)
      assert.deepEqual(session.getSnapshot(), {
        status: 'unlocked',
        email: 'new@example.com',
        kdf: { kdfSalt: request.kdfSalt, kdfIterations: 600_000 },
      })
    })
  })

  describe('changeMasterPassword', () => {
    const NEW_PASSWORD = 'a completely new master password'
    const READABLE = {
      id: '6f1c2c0e-1b7d-4c41-9a51-3f3a5a2b9c10',
      ...V.entry,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    }
    /** Not decryptable with the vector key: must travel unchanged. */
    const UNREADABLE = { ...READABLE, id: '7a2d3d1f-2c8e-4d52-8b62-4e4b6b3cad21', ciphertext: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' }

    async function setupUnlocked(options: Parameters<typeof createFakeSessionApi>[0] = {}) {
      const context = setup({ entryRecords: [READABLE, UNREADABLE], ...options })
      await context.session.unlock(EMAIL, V.password)
      return context
    }

    it('re-encrypts every readable entry with the new key, keeps unreadable ones, then uses the new key', async () => {
      const { session, calls, changePasswordRequest } = await setupUnlocked()
      await session.changeMasterPassword(V.password, NEW_PASSWORD)

      const request = changePasswordRequest()
      assert.ok(request)
      assert.equal(request.currentAuthKey, V.authKey)
      assert.equal(request.newKdfIterations, 600_000)
      assert.notEqual(request.newKdfSalt, V.kdfSalt)
      const newKeys = await deriveKeys(NEW_PASSWORD, { kdfSalt: request.newKdfSalt, kdfIterations: 600_000 })
      assert.equal(request.newAuthKey, newKeys.authKey)

      const [reencrypted, untouched] = request.entries
      assert.equal(reencrypted.id, READABLE.id)
      assert.notEqual(reencrypted.iv, READABLE.iv)
      assert.deepEqual(await decryptJson(newKeys.encKey, reencrypted), V.plaintext)
      assert.deepEqual(untouched, { id: UNREADABLE.id, iv: UNREADABLE.iv, ciphertext: UNREADABLE.ciphertext })

      // Nothing secret on the wire: neither password nor any plaintext field.
      const wire = JSON.stringify(calls)
      for (const secret of [V.password, NEW_PASSWORD, V.plaintext.value, V.plaintext.name, V.plaintext.note]) {
        assert.ok(!wire.includes(secret), secret)
      }

      assert.deepEqual(session.getSnapshot(), {
        status: 'unlocked',
        email: EMAIL,
        kdf: { kdfSalt: request.newKdfSalt, kdfIterations: 600_000 },
      })
      assert.deepEqual(await session.decrypt(reencrypted), V.plaintext)
      await assert.rejects(session.decrypt(READABLE), DecryptionError)
    })

    it('rejects a short new password before any work', async () => {
      const { session, methods } = await setupUnlocked()
      await assert.rejects(session.changeMasterPassword(V.password, 'short'), WeakMasterPasswordError)
      assert.deepEqual(methods(), ['prelogin', 'login'])
    })

    it('a wrong current password (403) → InvalidCurrentPasswordError, the old key keeps working', async () => {
      const { session } = await setupUnlocked({ changePasswordStatus: 403 })
      const before = session.getSnapshot()
      await assert.rejects(session.changeMasterPassword('wrong current password', NEW_PASSWORD), InvalidCurrentPasswordError)
      assert.equal(session.getSnapshot(), before)
      assert.deepEqual(await session.decrypt(READABLE), V.plaintext)
    })

    it('a vault changed meanwhile (409) → VaultChangedError', async () => {
      const { session } = await setupUnlocked({ changePasswordStatus: 409 })
      await assert.rejects(session.changeMasterPassword(V.password, NEW_PASSWORD), VaultChangedError)
    })

    it('a vault above the 4 MB request limit → VaultTooLargeError before anything is sent', async () => {
      const unreadable = { iv: 'AAAAAAAAAAAAAAAA', ciphertext: 'A'.repeat(90_000) }
      const entryRecords = Array.from({ length: 50 }, (_, index) => ({
        ...unreadable,
        id: String(index),
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      }))
      const { session, methods } = await setupUnlocked({ entryRecords })
      const before = session.getSnapshot()
      await assert.rejects(session.changeMasterPassword(V.password, NEW_PASSWORD), VaultTooLargeError)
      assert.equal(methods().includes('changePassword'), false)
      assert.equal(session.getSnapshot(), before)
    })

    it('locked during the change: stays locked and drops the token the change stored', async () => {
      let lockDuringChange = async () => {}
      const { session, methods } = await setupUnlocked({ beforeChangePassword: () => lockDuringChange() })
      lockDuringChange = () => session.lock()
      await assert.rejects(session.changeMasterPassword(V.password, NEW_PASSWORD), SessionLockedError)
      assert.equal(session.getSnapshot().status, 'locked')
      assert.equal(methods().at(-1), 'logout')
    })

    it('needs an open session', async () => {
      const { session, calls } = setup()
      await assert.rejects(session.changeMasterPassword(V.password, NEW_PASSWORD), SessionLockedError)
      assert.equal(calls.length, 0)
    })
  })
})
