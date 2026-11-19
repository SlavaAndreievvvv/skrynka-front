import { browserScheduler, type Scheduler } from '#core/common/index.ts'
import { CLIPBOARD_CLEAR_MS, type ClipboardWriter } from '../entities/clipboardConfig.ts'

export interface SecretClipboardOptions {
  clipboard: ClipboardWriter
  scheduler?: Scheduler
  clearAfterMs?: number
}

export interface SecretClipboard {
  /** Rejects when the browser refuses to copy. */
  copy(secret: string): Promise<void>
  /** Wipes a secret we copied right now (e.g. on lock). Never rejects. */
  clear(): Promise<void>
}

/** Only the last copy is wiped; the clipboard cannot be read, so it is overwritten blindly. */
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
      // Best effort: browsers refuse writes while the page is unfocused.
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
