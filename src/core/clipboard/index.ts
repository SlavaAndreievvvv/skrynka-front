/** Public API of core/clipboard: copying secrets that wipe themselves. */
export { CLIPBOARD_CLEAR_MS, type ClipboardWriter } from './entities/clipboardConfig.ts'
export {
  createSecretClipboard,
  type SecretClipboard,
  type SecretClipboardOptions,
} from './services/secretClipboard.ts'
