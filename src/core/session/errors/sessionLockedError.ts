/** The vault is locked: there is no encryption key in memory. */
export class SessionLockedError extends Error {
  constructor() {
    super('The vault is locked')
    this.name = 'SessionLockedError'
  }
}
