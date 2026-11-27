export const LOCALES = ['uk', 'en'] as const
export type Locale = (typeof LOCALES)[number]

/** For visitors whose browser asks for none of our languages. */
export const FALLBACK_LOCALE: Locale = 'en'

/** Each language is named in itself, so it can be found whatever is shown now. */
export const LOCALE_NAMES: Readonly<Record<Locale, string>> = { uk: 'Українська', en: 'English' }

const LANGUAGE_TAG_SEPARATOR = '-'

export function isLocale(candidate: unknown): candidate is Locale {
  return LOCALES.some((locale) => locale === candidate)
}

/** «uk-UA» → «uk»; «EN» → «en». */
function getBaseLanguage(languageTag: string): string {
  return languageTag.toLowerCase().split(LANGUAGE_TAG_SEPARATOR)[0] ?? ''
}

/** The saved choice wins; otherwise the first browser language we have; otherwise English. */
export function pickLocale(savedLocale: string | null, browserLanguages: readonly string[]): Locale {
  if (isLocale(savedLocale)) return savedLocale
  const browserLocale = browserLanguages.map(getBaseLanguage).find(isLocale)
  return browserLocale ?? FALLBACK_LOCALE
}
