import { useEffect, useState } from 'react'
import { getSecondsLeft } from '../utils/countdown.ts'

const TICK_MS = 1000

export interface CountdownWindow {
  startedAt: number
  deadline: number
}

/** Counting from `startedAt` until the first tick keeps a stale clock from showing more than the full time. */
export const useSecondsLeft = (countdown: CountdownWindow | null): number => {
  const [now, setNow] = useState(() => Date.now())
  const deadline = countdown === null ? null : countdown.deadline

  useEffect(() => {
    if (deadline === null) return undefined
    const intervalHandle = globalThis.setInterval(() => {
      const currentTime = Date.now()
      setNow(currentTime)
      if (currentTime >= deadline) globalThis.clearInterval(intervalHandle)
    }, TICK_MS)
    return () => globalThis.clearInterval(intervalHandle)
  }, [deadline])

  if (countdown === null) return 0
  return getSecondsLeft(countdown.deadline, Math.max(now, countdown.startedAt))
}
