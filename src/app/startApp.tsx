import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { secretClipboard, session } from './services.ts'
import './styles/reset.css'
import './styles/common.css'

const ROOT_ELEMENT_ID = 'root'

/** A page load always starts locked: revoke a refresh token left by a previous page. */
async function revokeLeftoverSession() {
  try {
    await session.lock()
  } catch (error) {
    console.error('Failed to revoke the leftover session', error)
  }
}

/** A copied secret must not outlive the session (manual lock, auto-lock, expired refresh). */
function clearClipboardOnLock() {
  session.subscribe(() => {
    if (session.getSnapshot().status !== 'locked') return
    // clear() never rejects: wiping the clipboard is best-effort by nature.
    secretClipboard.clear()
  })
}

function getRootElement(): HTMLElement {
  const rootElement = document.getElementById(ROOT_ELEMENT_ID)
  if (!rootElement) throw new Error(`#${ROOT_ELEMENT_ID} is missing in index.html`)
  return rootElement
}

export function startApp(): void {
  revokeLeftoverSession()
  clearClipboardOnLock()
  createRoot(getRootElement()).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
