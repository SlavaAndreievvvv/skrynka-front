const MS_PER_SECOND = 1000

/** Whole seconds until `deadline` (rounded up, so "1 с" shows until the very end); never below 0. */
export function getSecondsLeft(deadline: number, now: number): number {
  return Math.max(0, Math.ceil((deadline - now) / MS_PER_SECOND))
}
