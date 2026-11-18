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

/** Throws RangeError unless the length is an integer within the allowed bounds. */
export function assertPasswordLength(length: number): void {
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

/** Alphabets of the enabled sets; throws RangeError when none is enabled. */
export function getEnabledCharsets(options: PasswordOptions): string[] {
  const charsets = CHARSET_NAMES.filter((name) => options[name]).map((name) => CHARSETS[name])
  if (charsets.length === 0) {
    throw new RangeError('At least one character set must be enabled')
  }
  return charsets
}
