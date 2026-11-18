import type { Scheduler } from '../services/scheduler.ts'

interface ScheduledTask {
  runAt: number
  callback: () => void
  isDone: boolean
}

/** Manual clock: time moves only via `advanceBy`, running due timers in order. */
export function createFakeScheduler() {
  let currentTime = 0
  const tasks: ScheduledTask[] = []

  const scheduler: Scheduler = {
    schedule(callback, delayMs) {
      const task: ScheduledTask = { runAt: currentTime + delayMs, callback, isDone: false }
      tasks.push(task)
      return () => {
        task.isDone = true
      }
    },
    now: () => currentTime,
  }

  function findNextDueTask(until: number): ScheduledTask | undefined {
    return tasks
      .filter((task) => !task.isDone && task.runAt <= until)
      .sort((left, right) => left.runAt - right.runAt)[0]
  }

  return {
    scheduler,
    advanceBy(ms: number) {
      const targetTime = currentTime + ms
      for (let task = findNextDueTask(targetTime); task; task = findNextDueTask(targetTime)) {
        currentTime = task.runAt
        task.isDone = true
        task.callback()
      }
      currentTime = targetTime
    },
    countPendingTimers: () => tasks.filter((task) => !task.isDone).length,
  }
}

/** EventTarget that counts its listeners, to prove nothing leaks after stop(). */
export class CountingEventTarget extends EventTarget {
  listenerCount = 0

  override addEventListener(...args: Parameters<EventTarget['addEventListener']>): void {
    this.listenerCount++
    super.addEventListener(...args)
  }

  override removeEventListener(...args: Parameters<EventTarget['removeEventListener']>): void {
    this.listenerCount--
    super.removeEventListener(...args)
  }
}
