import {
  CHARSET_NAMES,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  type CharsetName,
} from '#core/crypto/index.ts'

const DECIMAL_DIGITS = /^\d+$/

/** The typed length as a number, or `null` when it is not a whole number within the bounds. */
export function parsePasswordLength(lengthText: string): number | null {
  const trimmed = lengthText.trim()
  if (!DECIMAL_DIGITS.test(trimmed)) return null
  const length = Number(trimmed)
  const isWithinBounds = length >= MIN_PASSWORD_LENGTH && length <= MAX_PASSWORD_LENGTH
  return isWithinBounds ? length : null
}

/**
 * Where the slider stands for the typed length: a whole number out of range
 * pins it to the nearest bound (so it never jumps away from what was typed);
 * `null` for anything that is not a whole number.
 */
export function clampPasswordLength(lengthText: string): number | null {
  const trimmed = lengthText.trim()
  if (!DECIMAL_DIGITS.test(trimmed)) return null
  return Math.min(MAX_PASSWORD_LENGTH, Math.max(MIN_PASSWORD_LENGTH, Number(trimmed)))
}

/** A password needs at least one character set. */
export function hasEnabledCharset(charsets: Record<CharsetName, boolean>): boolean {
  return CHARSET_NAMES.some((name) => charsets[name])
}
