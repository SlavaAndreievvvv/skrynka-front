import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { session } from './services.ts'
import './styles/reset.css'
import './styles/common.css'

const ROOT_ELEMENT_ID = 'root'

/**
 * A page load always starts locked (keys live only in memory). Revoke any
 * refresh token left behind by a previous page so it cannot linger for 30 days.
 */
async function revokeLeftoverSession() {
  try {
    await session.lock()
  } catch (error) {
    console.error('Failed to revoke the leftover session', error)
  }
}

function getRootElement(): HTMLElement {
  const rootElement = document.getElementById(ROOT_ELEMENT_ID)
  if (!rootElement) throw new Error(`#${ROOT_ELEMENT_ID} is missing in index.html`)
  return rootElement
}

/** Startup: revoke a leftover session, then render the app. */
export function startApp(): void {
  revokeLeftoverSession()
  createRoot(getRootElement()).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
