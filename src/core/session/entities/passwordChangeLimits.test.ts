import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { ChangePasswordRequest } from '#core/api/index.ts'
import { isPasswordChangeTooLarge, PASSWORD_CHANGE_MAX_BODY_BYTES } from './passwordChangeLimits.ts'

function buildRequest(ciphertextLength: number): ChangePasswordRequest {
  return {
    currentAuthKey: 'A'.repeat(44),
    newAuthKey: 'B'.repeat(44),
    newKdfSalt: 'C'.repeat(24),
    newKdfIterations: 600_000,
    entries: [{ id: 'entry', iv: 'D'.repeat(16), ciphertext: 'E'.repeat(ciphertextLength) }],
  }
}

describe('isPasswordChangeTooLarge', () => {
  it('measures the JSON body the client sends against the 4 MB server limit', () => {
    const overhead = JSON.stringify(buildRequest(0)).length
    const fitting = PASSWORD_CHANGE_MAX_BODY_BYTES - overhead
    assert.equal(isPasswordChangeTooLarge(buildRequest(fitting)), false)
    assert.equal(isPasswordChangeTooLarge(buildRequest(fitting + 1)), true)
  })
})
