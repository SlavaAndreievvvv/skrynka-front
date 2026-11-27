import { en } from '../en/index.ts'
import { uk } from '../uk/index.ts'
import { getLocale } from './localeState.ts'
import type { Locale } from './locales.ts'
import type { Messages } from './messages.ts'

const MESSAGES_BY_LOCALE: Readonly<Record<Locale, Messages>> = { uk, en }

/** Read during render, never at module level: the language can change after the module loads. */
export function getMessages(): Messages {
  return MESSAGES_BY_LOCALE[getLocale()]
}
