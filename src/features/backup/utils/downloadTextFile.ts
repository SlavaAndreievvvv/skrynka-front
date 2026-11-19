export interface TextFile {
  fileName: string
  text: string
  mimeType: string
}

/** Some browsers resolve the blob: URL after click() returns, so it is revoked a moment later. */
const REVOKE_DELAY_MS = 1000

/** Browser-only (needs `document`), no unit test; a blob: URL works under the CSP. */
export function downloadTextFile({ fileName, text, mimeType }: TextFile): void {
  const url = URL.createObjectURL(new Blob([text], { type: mimeType }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  globalThis.setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)
}
