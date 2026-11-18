import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { getRedirectPath } from './routeAccess.ts'

describe('getRedirectPath', () => {
  it('lets each visitor open the routes meant for them', () => {
    assert.equal(getRedirectPath('locked', 'locked'), null)
    assert.equal(getRedirectPath('unlocked', 'unlocked'), null)
  })

  it('sends a locked visitor from the vault to /login', () => {
    assert.equal(getRedirectPath('unlocked', 'locked'), '/login')
  })

  it('sends an unlocked user away from /login and /register to the vault', () => {
    assert.equal(getRedirectPath('locked', 'unlocked'), '/vault')
  })
})
