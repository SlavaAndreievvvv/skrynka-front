import { getLocale } from '../locale/localeState.ts'
import type { Locale } from '../locale/locales.ts'

const buildIntegerFormat = (locale: Locale) => new Intl.NumberFormat(locale, { maximumFractionDigits: 0 })

const INTEGER_FORMATS: Readonly<Record<Locale, Intl.NumberFormat>> = {
  uk: buildIntegerFormat('uk'),
  en: buildIntegerFormat('en'),
}

/** «600 000» (a narrow no-break space) / «600,000». */
export function formatInteger(count: number): string {
  return INTEGER_FORMATS[getLocale()].format(count)
}
