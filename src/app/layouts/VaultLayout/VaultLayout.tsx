import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { createAutoLock } from '#core/idle/index.ts'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { useSessionSnapshot } from '../../hooks/useSessionSnapshot.ts'
import { session } from '../../services.ts'
import styles from './VaultLayout.module.css'

const text = uk.vault

async function lockSession() {
  try {
    await session.lock()
  } catch (error) {
    console.error('Failed to lock the vault', error)
  }
}

/**
 * Frame of the unlocked app: who is signed in + lock; the page renders in
 * <Outlet/>. While it is shown, 5 minutes without activity lock the vault.
 */
export function VaultLayout() {
  const sessionSnapshot = useSessionSnapshot(session)
  const isUnlocked = sessionSnapshot.status === 'unlocked'

  useEffect(() => {
    if (!isUnlocked) return undefined
    const autoLock = createAutoLock({ target: window, onIdle: lockSession })
    autoLock.start()
    return () => autoLock.stop()
  }, [isUnlocked])

  if (!isUnlocked) return null
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <p className={styles.account}>{text.signedInAs(sessionSnapshot.email)}</p>
        <Button variant="secondary" onClick={lockSession}>
          {text.lockButton}
        </Button>
      </header>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  )
}
