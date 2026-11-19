/** Zeroes the bytes after `action`, even if it throws (Web Crypto keeps its own copy). */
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
