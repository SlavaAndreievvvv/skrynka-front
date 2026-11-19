import { browserScheduler, type Scheduler } from '#core/common/index.ts'
import { CLIPBOARD_CLEAR_MS, type ClipboardWriter } from '../entities/clipboardConfig.ts'

export interface SecretClipboardOptions {
  clipboard: ClipboardWriter
  scheduler?: Scheduler
  clearAfterMs?: number
}

export interface SecretClipboard {
  /** Copies the secret and schedules its wiping. Rejects when the browser refuses to copy. */
  copy(secret: string): Promise<void>
  /** Wipes a secret we copied right now (e.g. on lock). Never rejects. */
  clear(): Promise<void>
}

/**
 * Copies secrets so they do not stay in the clipboard: each copy restarts the
 * timer, and only the last one is wiped. The clipboard cannot be read without
 * a permission prompt, so whatever is there after the timeout is overwritten.
 */
export function createSecretClipboard({
  clipboard,
  scheduler = browserScheduler,
  clearAfterMs = CLIPBOARD_CLEAR_MS,
}: SecretClipboardOptions): SecretClipboard {
  let cancelScheduledClear: (() => void) | null = null

  function cancelPendingClear(): boolean {
    if (!cancelScheduledClear) return false
    cancelScheduledClear()
    cancelScheduledClear = null
    return true
  }

  async function clear(): Promise<void> {
    if (!cancelPendingClear()) return
    try {
      await clipboard.writeText('')
    } catch {
      // Best effort: browsers refuse clipboard writes while the page is not
      // focused, and there is nothing else we can do about it.
    }
  }

  return {
    async copy(secret) {
      await clipboard.writeText(secret)
      cancelPendingClear()
      cancelScheduledClear = scheduler.schedule(clear, clearAfterMs)
    },
    clear,
  }
}
