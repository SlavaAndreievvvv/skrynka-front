/**
 * Domain errors of a master-password change, mapped from HTTP statuses in
 * mapPasswordChangeError.ts; the original ApiError is kept in `cause`.
 */

/** The "current master password" was wrong (403 from /account/password). Nothing changed. */
export class InvalidCurrentPasswordError extends Error {
  constructor(options?: ErrorOptions) {
    super('The current master password is wrong', options)
    this.name = 'InvalidCurrentPasswordError'
  }
}

/** Entries were added or removed meanwhile, e.g. in another tab (409). Nothing changed. */
export class VaultChangedError extends Error {
  constructor(options?: ErrorOptions) {
    super('The vault changed during the master-password change', options)
    this.name = 'VaultChangedError'
  }
}
