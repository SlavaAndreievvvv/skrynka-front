import { randomInt } from './random.ts'

export const CHARSETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/',
} as const

export type CharsetName = keyof typeof CHARSETS

export interface PasswordOptions {
  length: number
  lower: boolean
  upper: boolean
  digits: boolean
  symbols: boolean
}

export const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 20,
  lower: true,
  upper: true,
  digits: true,
  symbols: true,
}

export const MIN_PASSWORD_LENGTH = 8
export const MAX_PASSWORD_LENGTH = 128

/**
 * Uniformly random password that contains at least one character
 * from every enabled set. Uses only crypto.getRandomValues.
 */
export function generatePassword(
  options: PasswordOptions = DEFAULT_PASSWORD_OPTIONS,
): string {
  const sets = (Object.keys(CHARSETS) as CharsetName[])
    .filter((name) => options[name])
    .map((name) => CHARSETS[name])

  if (sets.length === 0) {
    throw new RangeError('At least one character set must be enabled')
  }
  if (
    !Number.isInteger(options.length) ||
    options.length < MIN_PASSWORD_LENGTH ||
    options.length > MAX_PASSWORD_LENGTH
  ) {
    throw new RangeError(
      `Password length must be ${MIN_PASSWORD_LENGTH}..${MAX_PASSWORD_LENGTH}`,
    )
  }

  const alphabet = sets.join('')
  const chars = sets.map(pick) // one guaranteed char per set
  while (chars.length < options.length) chars.push(pick(alphabet))
  return shuffle(chars).join('')
}

function pick(alphabet: string): string {
  return alphabet[randomInt(alphabet.length)]
}

/** Fisher–Yates with an unbiased index source. */
function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}
