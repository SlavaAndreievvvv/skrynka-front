/** The encrypted entry would exceed the server's ciphertext limit. */
export class EntryTooLargeError extends Error {
  constructor() {
    super('The entry is too large to store')
    this.name = 'EntryTooLargeError'
  }
}

/** Decrypted fine but is not a valid entry (e.g. written by an incompatible version). */
export class UnreadableEntryError extends Error {
  constructor() {
    super('The entry content is not readable')
    this.name = 'UnreadableEntryError'
  }
}

/** The entry does not exist or belongs to someone else (404 from /entries/:id). */
export class EntryNotFoundError extends Error {
  constructor(options?: ErrorOptions) {
    super('The entry was not found', options)
    this.name = 'EntryNotFoundError'
  }
}

/** Rate limit hit on /entries (429). */
export class TooManyRequestsError extends Error {
  constructor(options?: ErrorOptions) {
    super('Too many requests, try again later', options)
    this.name = 'TooManyRequestsError'
  }
}
