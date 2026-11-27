import { getLocale } from '../locale/localeState.ts'
import type { Locale } from '../locale/locales.ts'

const buildDateFormat = (locale: Locale) =>
  new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' })

const DATE_FORMATS: Readonly<Record<Locale, Intl.DateTimeFormat>> = {
  uk: buildDateFormat('uk'),
  en: buildDateFormat('en'),
}

/** «18 листопада 2026 р.» / «November 18, 2026»; an unreadable timestamp is shown as it is. */
export function formatDate(isoTimestamp: string): string {
  const date = new Date(isoTimestamp)
  if (Number.isNaN(date.getTime())) return isoTimestamp
  return DATE_FORMATS[getLocale()].format(date)
}
