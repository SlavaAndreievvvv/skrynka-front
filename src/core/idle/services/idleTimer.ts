import type { Scheduler } from '#core/common/index.ts'

export interface IdleTimerOptions {
  timeoutMs: number
  onIdle: () => void
  scheduler: Scheduler
}

export interface IdleTimer {
  start(): void
  /** Restarts the countdown; ignored when the timer is not running. */
  reset(): void
  stop(): void
}

/** Fires `onIdle` once when `timeoutMs` passes without a reset. */
export function createIdleTimer({ timeoutMs, onIdle, scheduler }: IdleTimerOptions): IdleTimer {
  let cancelCountdown: (() => void) | undefined

  function cancel() {
    if (!cancelCountdown) return
    cancelCountdown()
    cancelCountdown = undefined
  }

  function fire() {
    cancelCountdown = undefined
    onIdle()
  }

  function startCountdown() {
    cancel()
    cancelCountdown = scheduler.schedule(fire, timeoutMs)
  }

  return {
    start: startCountdown,
    reset() {
      if (!cancelCountdown) return
      startCountdown()
    },
    stop: cancel,
  }
}
