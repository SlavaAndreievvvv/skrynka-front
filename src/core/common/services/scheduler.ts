/** Time source + one-shot timers, injectable so tests can move time by hand. */
export interface Scheduler {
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
