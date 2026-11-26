import type { ChangePasswordRequest } from '#core/api/index.ts'

/** The server limit for POST /account/password (Vercel Functions accept 4.5 MB). */
export const PASSWORD_CHANGE_MAX_BODY_BYTES = 4 * 1024 * 1024

const utf8Encoder = new TextEncoder()

/** Exactly what the API client sends: the JSON body, in UTF-8 bytes. */
export function isPasswordChangeTooLarge(request: ChangePasswordRequest): boolean {
  return utf8Encoder.encode(JSON.stringify(request)).length > PASSWORD_CHANGE_MAX_BODY_BYTES
}
