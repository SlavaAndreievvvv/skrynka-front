import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { session } from './services.ts'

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

revokeLeftoverSession()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
