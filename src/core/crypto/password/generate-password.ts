import { pickRandomItem, shuffle } from '../bytes/random.ts'
import { CHARSET_NAMES, CHARSETS, type CharsetName } from './charsets.ts'

export type PasswordOptions = { length: number } & Record<CharsetName, boolean>

export const MIN_PASSWORD_LENGTH = 8
export const MAX_PASSWORD_LENGTH = 128

export const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 20,
  lower: true,
  upper: true,
  digits: true,
  symbols: true,
}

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

function getEnabledCharsets(options: PasswordOptions): string[] {
  const charsets = CHARSET_NAMES.filter((name) => options[name]).map((name) => CHARSETS[name])
  if (charsets.length === 0) {
    throw new RangeError('At least one character set must be enabled')
  }
  return charsets
}

function assertPasswordLength(length: number): void {
  if (
    !Number.isInteger(length) ||
    length < MIN_PASSWORD_LENGTH ||
    length > MAX_PASSWORD_LENGTH
  ) {
    throw new RangeError(
      `Password length must be ${MIN_PASSWORD_LENGTH}..${MAX_PASSWORD_LENGTH}`,
    )
  }
}
