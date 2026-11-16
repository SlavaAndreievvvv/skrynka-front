import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { deriveKeys } from '../../crypto/index.ts'
import { VECTOR_V1 as V } from '../../crypto/testing/vector-v1.ts'
import { AccountExistsError, InvalidCredentialsError } from '../errors/auth-errors.ts'
import { SessionLockedError } from '../errors/session-locked-error.ts'
import { WeakMasterPasswordError } from '../errors/weak-master-password-error.ts'
import { createFakeSessionApi } from '../testing/fake-session-api.ts'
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
})
