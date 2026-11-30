import { getBrowserStorage, type KeyValueStorage } from '#core/common/index.ts'
import { isEmailWellFormed, normalizeEmail } from '../entities/credentials.ts'

/** Next to the interface language, the only thing Skrynka keeps in localStorage (security.md). */
export const LAST_EMAIL_STORAGE_KEY = 'skrynka:last-email'

export type EmailStorage = KeyValueStorage

export interface LastEmailStore {
  /** The remembered email, or '' when there is none (or storage is unavailable). */
  read(): string
  save(email: string): void
}

export function createLastEmailStore(
  storage: EmailStorage | null = getBrowserStorage(),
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
