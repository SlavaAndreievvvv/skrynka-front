import {
  assertPasswordLength,
  DEFAULT_PASSWORD_OPTIONS,
  getEnabledCharsets,
  type PasswordOptions,
} from '../entities/passwordOptions.ts'
import { pickRandomItem, shuffle } from '../utils/random.ts'

/** Uniformly random, with at least one character of every enabled set. */
export function generatePassword(
  options: PasswordOptions = DEFAULT_PASSWORD_OPTIONS,
): string {
  assertPasswordLength(options.length)
  const charsets = getEnabledCharsets(options)
  const alphabet = charsets.join('')

  const guaranteed = charsets.map((charset) => pickRandomItem(charset))
  const filler = Array.from({ length: options.length - guaranteed.length }, () =>
    pickRandomItem(alphabet),
  )
  return shuffle([...guaranteed, ...filler]).join('')
}
