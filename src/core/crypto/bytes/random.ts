/** Cryptographically secure randomness only — never Math.random. */

const UINT32_RANGE = 2 ** 32

export function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(length))
}

/** Uniform integer in [0, max) via rejection sampling (no modulo bias). */
export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0 || max > UINT32_RANGE) {
    throw new RangeError(`randomInt: max must be an integer in 1..2^32, got ${max}`)
  }
  const unbiasedLimit = UINT32_RANGE - (UINT32_RANGE % max)
  const sample = new Uint32Array(1)
  do {
    crypto.getRandomValues(sample)
  } while (sample[0] >= unbiasedLimit)
  return sample[0] % max
}

export function randomItem<T>(items: ArrayLike<T>): T {
  return items[randomInt(items.length)]
}

/** Fisher–Yates on a copy; the input is left untouched. */
export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
