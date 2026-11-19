/** Wrong key, tampering or a malformed payload; deliberately carries no details. */
export class DecryptionError extends Error {
  constructor() {
    super('Unable to decrypt data')
    this.name = 'DecryptionError'
  }
}
