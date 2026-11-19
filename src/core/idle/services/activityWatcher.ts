import type { Scheduler } from '#core/common/index.ts'
import { ACTIVITY_EVENTS } from '../entities/idleConfig.ts'

export interface ActivityWatcherOptions {
  /** Usually `window`; any EventTarget in tests. */
  target: EventTarget
  onActivity: () => void
  scheduler: Scheduler
  throttleMs: number
}

/** Reports user activity at most once per `throttleMs`. Returns an unsubscribe function. */
export function watchActivity({
  target,
  onActivity,
  scheduler,
  throttleMs,
}: ActivityWatcherOptions): () => void {
  let lastReportedAt = Number.NEGATIVE_INFINITY

  function handleActivity() {
    const now = scheduler.now()
    if (now - lastReportedAt < throttleMs) return
    lastReportedAt = now
    onActivity()
  }

  for (const eventName of ACTIVITY_EVENTS) {
    target.addEventListener(eventName, handleActivity, { passive: true })
  }
  return () => {
    for (const eventName of ACTIVITY_EVENTS) {
      target.removeEventListener(eventName, handleActivity)
    }
  }
}
