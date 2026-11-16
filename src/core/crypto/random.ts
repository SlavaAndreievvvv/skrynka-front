/** Cryptographically secure randomness only (never Math.random). */

export function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(length))
}

const UINT32_RANGE = 2 ** 32

/** Uniform integer in [0, max) — rejection sampling, no modulo bias. */
export function randomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0 || max > UINT32_RANGE) {
    throw new RangeError(`randomInt: max must be an integer in 1..2^32, got ${max}`)
  }
  const limit = UINT32_RANGE - (UINT32_RANGE % max)
  const buffer = new Uint32Array(1)
  for (;;) {
    crypto.getRandomValues(buffer)
    if (buffer[0] < limit) return buffer[0] % max
  }
}
