/** What Skrynka needs from `localStorage`; a fake in tests. */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

/** Boundary: merely touching `localStorage` throws in some privacy modes. */
export function getBrowserStorage(): KeyValueStorage | null {
  try {
    return globalThis.localStorage
  } catch {
    return null
  }
}
