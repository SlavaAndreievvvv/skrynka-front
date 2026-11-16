import { createApiClient } from '../core/api/index.ts'
import { createSession } from '../core/session/index.ts'

/** Composition root: the single API client and session for the whole app. */
export const api = createApiClient()
export const session = createSession(api)
