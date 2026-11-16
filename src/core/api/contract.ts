/**
 * Mirror of the skrynka-back HTTP contract (CLAUDE.md → "API").
 * The repos are separate, so this is kept in sync by hand and verified
 * end-to-end by `npm run test:integration`.
 */

export const API_BASE_URL = '/api'

export interface KdfParamsResponse {
  kdfSalt: string
  kdfIterations: number
}

export interface AccessTokenResponse {
  accessToken: string
}

export interface LoginRequest {
  email: string
  /** HKDF-derived key, never the master password. */
  authKey: string
}

export interface RegisterRequest extends LoginRequest {
  kdfSalt: string
  kdfIterations: number
}

/** Encrypted entry body; both fields are base64. */
export interface EntryPayload {
  iv: string
  ciphertext: string
}

export interface EntryRecord extends EntryPayload {
  id: string
  createdAt: string
  updatedAt: string
}
