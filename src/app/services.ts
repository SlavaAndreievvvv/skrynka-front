import { createApiClient } from '../core/api/index.ts'
import { createLastEmailStore, createSession } from '../core/session/index.ts'

/**
 * Composition root: the single API client, session and last-email store for
 * the whole app. Only `app/` imports this file; features get what they need
 * as props from App.
 */
export const api = createApiClient()
export const session = createSession(api)
export const lastEmailStore = createLastEmailStore()
