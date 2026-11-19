/** Hand-kept mirror of the skrynka-back contract, verified by `npm run test:integration`. */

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

export interface ReencryptedEntry extends EntryPayload {
  id: string
}

export interface ChangePasswordRequest {
  /** Fresh proof of the current master password (HKDF-derived, never the password). */
  currentAuthKey: string
  newAuthKey: string
  newKdfSalt: string
  newKdfIterations: number
  /** Every entry of the account: re-encrypted, or unchanged when unreadable. */
  entries: ReencryptedEntry[]
}
