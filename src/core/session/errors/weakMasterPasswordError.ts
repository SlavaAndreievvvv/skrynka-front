import { MIN_MASTER_PASSWORD_LENGTH } from '../entities/credentials.ts'

export class WeakMasterPasswordError extends Error {
  constructor() {
    super(`The master password must be at least ${MIN_MASTER_PASSWORD_LENGTH} characters`)
    this.name = 'WeakMasterPasswordError'
  }
}
