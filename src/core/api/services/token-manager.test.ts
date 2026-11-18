import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ApiError } from '../errors/api-error.ts'
import { NetworkError } from '../errors/network-error.ts'
import { createTokenManager } from './token-manager.ts'

/**
 * A refresh whose outcome the test decides later. resolve/reject settle
 * EVERY pending call, so a broken single-flight fails an assertion
 * instead of leaving promises hanging forever.
 */
function createControllableRefresh() {
  let pending: { resolve: (t: string) => void; reject: (e: unknown) => void }[] = []
  let calls = 0
  const settleAll = (settle: (p: (typeof pending)[number]) => void) => {
    const settling = pending
    pending = []
    settling.forEach(settle)
  }
  return {
    requestRefresh: () => {
      calls++
      return new Promise<string>((resolve, reject) => pending.push({ resolve, reject }))
    },
    calls: () => calls,
    resolve: (token: string) => settleAll((p) => p.resolve(token)),
    reject: (error: unknown) => settleAll((p) => p.reject(error)),
  }
}

function setup() {
  const refresh = createControllableRefresh()
  let expiredCount = 0
  const tokens = createTokenManager({
    requestRefresh: refresh.requestRefresh,
    onExpired: () => expiredCount++,
  })
  return { tokens, refresh, expiredCount: () => expiredCount }
}

describe('createTokenManager', () => {
  it('set / clear / current', () => {
    const { tokens } = setup()
    assert.equal(tokens.current(), undefined)
    tokens.set('a')
    assert.equal(tokens.current(), 'a')
    tokens.clear()
    assert.equal(tokens.current(), undefined)
  })

  it('renew reuses a token renewed meanwhile, without refreshing', async () => {
    const { tokens, refresh } = setup()
    tokens.set('new')
    assert.equal(await tokens.renew('old'), 'new')
    assert.equal(refresh.calls(), 0)
  })

  it('concurrent renewals share exactly one refresh', async () => {
    const { tokens, refresh } = setup()
    tokens.set('stale')
    const renewals = Array.from({ length: 5 }, () => tokens.renew('stale'))
    refresh.resolve('fresh')

    assert.deepEqual(await Promise.all(renewals), Array(5).fill('fresh'))
    assert.equal(refresh.calls(), 1)
    assert.equal(tokens.current(), 'fresh')
  })

  it('starts a new refresh once the previous one has settled', async () => {
    const { tokens, refresh } = setup()
    tokens.set('t0')
    const first = tokens.renew('t0')
    refresh.resolve('t1')
    await first
    const second = tokens.renew('t1')
    refresh.resolve('t2')
    assert.equal(await second, 't2')
    assert.equal(refresh.calls(), 2)
  })

  it('a rejected refresh (401) expires the session and notifies once', async () => {
    const { tokens, refresh, expiredCount } = setup()
    tokens.set('stale')
    const renewals = [tokens.renew('stale'), tokens.renew('stale')]
    refresh.reject(new ApiError(401, '/auth/refresh'))

    assert.deepEqual(await Promise.all(renewals), [undefined, undefined])
    assert.equal(refresh.calls(), 1)
    assert.equal(tokens.current(), undefined)
    assert.equal(expiredCount(), 1)
  })

  it('a network failure keeps the session and propagates', async () => {
    const { tokens, refresh, expiredCount } = setup()
    tokens.set('stale')
    const renewal = tokens.renew('stale')
    refresh.reject(new NetworkError('/auth/refresh'))

    await assert.rejects(renewal, NetworkError)
    assert.equal(tokens.current(), 'stale')
    assert.equal(expiredCount(), 0)
  })

  it('a refresh finishing after clear() cannot revive the session', async () => {
    const { tokens, refresh, expiredCount } = setup()
    tokens.set('stale')
    const renewal = tokens.renew('stale')
    tokens.clear() // the user locked the vault meanwhile
    refresh.resolve('late')

    assert.equal(await renewal, undefined)
    assert.equal(tokens.current(), undefined)
    assert.equal(expiredCount(), 0)
  })

  it('a refresh finishing after a new login cannot overwrite its token', async () => {
    const { tokens, refresh } = setup()
    tokens.set('old-session')
    const renewal = tokens.renew('old-session')
    tokens.set('new-session')
    refresh.reject(new ApiError(401, '/auth/refresh'))

    assert.equal(await renewal, 'new-session')
    assert.equal(tokens.current(), 'new-session')
  })

  it('expire() notifies only while a session is live', () => {
    const { tokens, expiredCount } = setup()
    tokens.expire()
    assert.equal(expiredCount(), 0)
    tokens.set('t')
    tokens.expire()
    tokens.expire()
    assert.equal(expiredCount(), 1)
  })
})
