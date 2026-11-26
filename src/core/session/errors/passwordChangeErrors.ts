/** The "current master password" was wrong (403 from /account/password). Nothing changed. */
export class InvalidCurrentPasswordError extends Error {
  constructor(options?: ErrorOptions) {
    super('The current master password is wrong', options)
    this.name = 'InvalidCurrentPasswordError'
  }
}

/** Every entry travels in one request; above the server limit (413) nothing can change. */
export class VaultTooLargeError extends Error {
  constructor(options?: ErrorOptions) {
    super('The re-encrypted vault does not fit into one request', options)
    this.name = 'VaultTooLargeError'
  }
}

/** Entries were added or removed meanwhile, e.g. in another tab (409). Nothing changed. */
export class VaultChangedError extends Error {
  constructor(options?: ErrorOptions) {
    super('The vault changed during the master-password change', options)
    this.name = 'VaultChangedError'
  }
}
