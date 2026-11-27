import { useSyncExternalStore } from 'react'
import { getLocale, LOCALE_NAMES, LOCALES, setLocale, subscribeToLocale, type Locale } from '#i18n/index.ts'

export const useLanguageSwitcher = () => {
  const currentLocale = useSyncExternalStore(subscribeToLocale, getLocale)

  const languages = LOCALES.map((locale) => ({ locale, name: LOCALE_NAMES[locale] }))

  // App re-renders the whole tree in the new language and remembers the choice.
  const selectLanguage = (locale: Locale) => setLocale(locale)

  return { currentLocale, languages, selectLanguage }
}
