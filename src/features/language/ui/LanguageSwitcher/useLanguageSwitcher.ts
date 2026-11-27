import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  getLocale,
  isLocaleLocked,
  LOCALE_NAMES,
  LOCALES,
  setLocale,
  subscribeToLocale,
  type Locale,
} from '#i18n/index.ts'

/**
 * A switch remounts the routes, so the pressed button is replaced by a new one.
 * This flag survives that remount and tells the new switcher to take the focus back.
 */
let isFocusReturnPending = false

export const useLanguageSwitcher = () => {
  const currentLocale = useSyncExternalStore(subscribeToLocale, getLocale)
  const isLocked = useSyncExternalStore(subscribeToLocale, isLocaleLocked)
  const [shouldFocusCurrent] = useState(() => isFocusReturnPending)

  const languages = LOCALES.map((locale) => ({ locale, name: LOCALE_NAMES[locale] }))

  // App re-renders the whole tree in the new language and remembers the choice.
  const selectLanguage = (locale: Locale) => {
    if (locale === currentLocale) return
    isFocusReturnPending = true
    setLocale(locale)
  }

  useEffect(() => {
    isFocusReturnPending = false
  }, [])

  return { currentLocale, isLocked, shouldFocusCurrent, languages, selectLanguage }
}
