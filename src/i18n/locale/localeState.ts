import type { Locale } from './locales.ts'

type LocaleListener = () => void

/**
 * The language of the whole interface. One per page, like the document's `lang`:
 * startApp picks it before the first render; until then (and in tests) it is Ukrainian.
 */
let currentLocale: Locale = 'uk'
/** Operations running now that a language switch (it remounts the routes) would cut off from the screen. */
let lockingOperationCount = 0
const listeners = new Set<LocaleListener>()

function notifyListeners(): void {
  for (const listener of listeners) listener()
}

export function getLocale(): Locale {
  return currentLocale
}

export function isLocaleLocked(): boolean {
  return lockingOperationCount > 0
}

/** Ignored while an operation holds the language (`withLocaleLocked`). */
export function setLocale(locale: Locale): void {
  if (isLocaleLocked() || locale === currentLocale) return
  currentLocale = locale
  notifyListeners()
}

/** `useSyncExternalStore`-compatible: returns the unsubscribe function. Fires on lock changes too. */
export function subscribeToLocale(listener: LocaleListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Keeps the language fixed while `operation` runs, so its progress and result stay on screen. */
export async function withLocaleLocked<T>(operation: () => Promise<T>): Promise<T> {
  lockingOperationCount += 1
  if (lockingOperationCount === 1) notifyListeners()
  try {
    return await operation()
  } finally {
    lockingOperationCount -= 1
    if (lockingOperationCount === 0) notifyListeners()
  }
}
