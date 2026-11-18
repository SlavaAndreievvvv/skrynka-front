import { isEmailWellFormed, normalizeEmail } from '../entities/credentials.ts'

/** The only thing Skrynka ever keeps in localStorage (security.md). */
export const LAST_EMAIL_STORAGE_KEY = 'skrynka:last-email'

export type EmailStorage = Pick<Storage, 'getItem' | 'setItem'>

export interface LastEmailStore {
  /** The remembered email, or '' when there is none (or storage is unavailable). */
  read(): string
  save(email: string): void
}

/** Boundary: merely touching `localStorage` throws in some privacy modes. */
export function getBrowserEmailStorage(): EmailStorage | null {
  try {
    return globalThis.localStorage
  } catch {
    return null
  }
}

export function createLastEmailStore(
  storage: EmailStorage | null = getBrowserEmailStorage(),
): LastEmailStore {
  return {
    read() {
      if (!storage) return ''
      try {
        const storedEmail = storage.getItem(LAST_EMAIL_STORAGE_KEY) ?? ''
        return isEmailWellFormed(storedEmail) ? normalizeEmail(storedEmail) : ''
      } catch {
        return ''
      }
    },
    save(email) {
      if (!storage || !isEmailWellFormed(email)) return
      try {
        storage.setItem(LAST_EMAIL_STORAGE_KEY, normalizeEmail(email))
      } catch {
        // Best effort: a full or blocked storage only costs the prefill.
      }
    },
  }
}
