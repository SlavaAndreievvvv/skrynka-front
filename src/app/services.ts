import { createApiClient } from '#core/api/index.ts'
import { createSecretClipboard } from '#core/clipboard/index.ts'
import { createLastEmailStore, createSession } from '#core/session/index.ts'
import { createVault } from '#core/vault/index.ts'
import { createLocalePreferenceStore, getMessages } from '#i18n/index.ts'

/** Composition root: only `app/` imports it; pages get dependencies as props. */
export const api = createApiClient()
export const session = createSession(api)
export const vault = createVault({
  api,
  session,
  getLegacyFieldNames: () => {
    const fieldNames = getMessages().vault.templateFieldNames
    return { username: fieldNames.login, value: fieldNames.value }
  },
})
export const secretClipboard = createSecretClipboard({ clipboard: navigator.clipboard })
export const lastEmailStore = createLastEmailStore()
export const localePreference = createLocalePreferenceStore()
