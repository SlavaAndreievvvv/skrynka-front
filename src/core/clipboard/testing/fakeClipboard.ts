import type { ClipboardWriter } from '../entities/clipboardConfig.ts'

/** In-memory clipboard; `shouldRefuse` mimics a browser denying access (unfocused page). */
export function createFakeClipboard() {
  let writeCount = 0

  const fakeClipboard = {
    text: '',
    shouldRefuse: false,
    async writeText(text: string) {
      if (fakeClipboard.shouldRefuse) {
        throw new DOMException('Document is not focused.', 'NotAllowedError')
      }
      writeCount++
      fakeClipboard.text = text
    },
    countWrites: () => writeCount,
  } satisfies ClipboardWriter & Record<string, unknown>

  return fakeClipboard
}
