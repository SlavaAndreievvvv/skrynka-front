/**
 * Passes sensitive bytes to `action`, then overwrites them with zeros —
 * whether `action` resolves or throws. Web Crypto copies key material on
 * import, so the caller's copy can be wiped right after.
 */
export async function withWiped<B extends Uint8Array, T>(
  bytes: B,
  action: (bytes: B) => T | Promise<T>,
): Promise<T> {
  try {
    return await action(bytes)
  } finally {
    bytes.fill(0)
  }
}
