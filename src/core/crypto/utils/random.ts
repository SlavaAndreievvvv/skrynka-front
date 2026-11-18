/** Cryptographically secure randomness only — never Math.random. */

const UINT32_RANGE = 2 ** 32

export function getRandomBytes(length: number): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(length))
}

/** Uniform integer in [0, max) via rejection sampling (no modulo bias). */
export function getRandomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0 || max > UINT32_RANGE) {
    throw new RangeError(`getRandomInt: max must be an integer in 1..2^32, got ${max}`)
  }
  const unbiasedLimit = UINT32_RANGE - (UINT32_RANGE % max)
  const sample = new Uint32Array(1)
  do {
    crypto.getRandomValues(sample)
  } while (sample[0] >= unbiasedLimit)
  return sample[0] % max
}

export function pickRandomItem<T>(items: ArrayLike<T>): T {
  return items[getRandomInt(items.length)]
}

/** Fisher–Yates on a copy; the input is left untouched. */
export function shuffle<T>(items: readonly T[]): T[] {
  const shuffled = [...items]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1)
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}
