/** A copied secret is wiped from the clipboard after this long. */
export const CLIPBOARD_CLEAR_MS = 30_000

/** The only part of the browser Clipboard API we use (easy to fake). */
export interface ClipboardWriter {
  writeText(text: string): Promise<void>
}
