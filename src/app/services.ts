import { createApiClient } from '#core/api/index.ts'
import { createSecretClipboard } from '#core/clipboard/index.ts'
import { createLastEmailStore, createSession } from '#core/session/index.ts'
import { createVault } from '#core/vault/index.ts'

/**
 * Composition root: the single API client, session, vault, clipboard and
 * last-email store for the whole app. Only `app/` imports this file; pages
 * get what they need as props from the router.
 */
export const api = createApiClient()
export const session = createSession(api)
export const vault = createVault({ api, session })
export const secretClipboard = createSecretClipboard({ clipboard: navigator.clipboard })
export const lastEmailStore = createLastEmailStore()
