import { browserScheduler, type Scheduler } from '#core/common/index.ts'
import { ACTIVITY_THROTTLE_MS, IDLE_TIMEOUT_MS } from '../entities/idleConfig.ts'
import { watchActivity } from './activityWatcher.ts'
import { createIdleTimer } from './idleTimer.ts'

export interface AutoLockOptions {
  target: EventTarget
  /** Called once when the user has been idle for `timeoutMs`; auto-lock stops itself first. */
  onIdle: () => void
  timeoutMs?: number
  scheduler?: Scheduler
}

export interface AutoLock {
  /** Idempotent: a second start() while running does nothing. */
  start(): void
  /** Removes every listener and timer. */
  stop(): void
}

export function createAutoLock({
  target,
  onIdle,
  timeoutMs = IDLE_TIMEOUT_MS,
  scheduler = browserScheduler,
}: AutoLockOptions): AutoLock {
  let stopWatching: (() => void) | undefined

  const idleTimer = createIdleTimer({
    timeoutMs,
    scheduler,
    onIdle: () => {
      stop()
      onIdle()
    },
  })

  function stop() {
    idleTimer.stop()
    if (!stopWatching) return
    stopWatching()
    stopWatching = undefined
  }

  return {
    start() {
      if (stopWatching) return
      idleTimer.start()
      stopWatching = watchActivity({
        target,
        scheduler,
        throttleMs: ACTIVITY_THROTTLE_MS,
        onActivity: () => idleTimer.reset(),
      })
    },
    stop,
  }
}
