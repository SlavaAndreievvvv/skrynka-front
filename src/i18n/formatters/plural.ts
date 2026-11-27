import { getMessages } from '../locale/getMessages.ts'
import { getLocale } from '../locale/localeState.ts'
import type { Locale } from '../locale/locales.ts'

const PLURAL_RULES: Readonly<Record<Locale, Intl.PluralRules>> = {
  uk: new Intl.PluralRules('uk'),
  en: new Intl.PluralRules('en'),
}

/** «1 запис», «3 записи», «5 записів» / «1 entry», «5 entries». */
export function formatEntryCount(count: number): string {
  const words = getMessages().vault.entryCountWords
  const category = PLURAL_RULES[getLocale()].select(count)
  return `${count} ${words[category] ?? words.other}`
}
