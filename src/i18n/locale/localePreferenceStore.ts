import { getBrowserStorage, type KeyValueStorage } from '#core/common/index.ts'
import { isLocale, type Locale } from './locales.ts'

/** Allowed in localStorage next to the last email (security.md): a language is not a secret. */
export const LOCALE_STORAGE_KEY = 'skrynka:locale'

export interface LocalePreferenceStore {
  /** The language the visitor chose, or null when they never did (or storage is unavailable). */
  read(): Locale | null
  save(locale: Locale): void
}

export function createLocalePreferenceStore(
  storage: KeyValueStorage | null = getBrowserStorage(),
): LocalePreferenceStore {
  return {
    read() {
      if (!storage) return null
      try {
        const storedLocale = storage.getItem(LOCALE_STORAGE_KEY)
        return isLocale(storedLocale) ? storedLocale : null
      } catch {
        return null
      }
    },
    save(locale) {
      if (!storage) return
      try {
        storage.setItem(LOCALE_STORAGE_KEY, locale)
      } catch {
        // Best effort: a full or blocked storage only means the browser language is used next time.
      }
    },
  }
}
