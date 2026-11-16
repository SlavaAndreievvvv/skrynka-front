/**
 * Wrong key, tampered data or a malformed payload. Deliberately carries
 * no details: no plaintext, key material or underlying DOMException.
 */
export class DecryptionError extends Error {
  constructor() {
    super('Unable to decrypt data')
    this.name = 'DecryptionError'
  }
}
