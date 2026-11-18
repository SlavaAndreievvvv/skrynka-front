import {
  assertPasswordLength,
  DEFAULT_PASSWORD_OPTIONS,
  getEnabledCharsets,
  type PasswordOptions,
} from '../entities/password-options.ts'
import { pickRandomItem, shuffle } from '../utils/random.ts'

/**
 * Uniformly random password with at least one character from every enabled
 * set. MIN_PASSWORD_LENGTH ≥ number of sets, so the guarantee always fits.
 */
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
