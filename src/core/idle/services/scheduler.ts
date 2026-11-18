/** Time source + one-shot timers, injectable so tests can move time by hand. */
export interface Scheduler {
  /** Runs `callback` after `delayMs`; returns a function that cancels it. */
  schedule(callback: () => void, delayMs: number): () => void
  now(): number
}

export const browserScheduler: Scheduler = {
  schedule(callback, delayMs) {
    const timerHandle = globalThis.setTimeout(callback, delayMs)
    return () => globalThis.clearTimeout(timerHandle)
  },
  now: () => Date.now(),
}
