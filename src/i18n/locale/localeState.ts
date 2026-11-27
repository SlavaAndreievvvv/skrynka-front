import type { Locale } from './locales.ts'

type LocaleListener = () => void

/**
 * The language of the whole interface. One per page, like the document's `lang`:
 * startApp picks it before the first render; until then (and in tests) it is Ukrainian.
 */
let currentLocale: Locale = 'uk'
const listeners = new Set<LocaleListener>()

export function getLocale(): Locale {
  return currentLocale
}

export function setLocale(locale: Locale): void {
  if (locale === currentLocale) return
  currentLocale = locale
  for (const listener of listeners) listener()
}

/** `useSyncExternalStore`-compatible: returns the unsubscribe function. */
export function subscribeToLocale(listener: LocaleListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
