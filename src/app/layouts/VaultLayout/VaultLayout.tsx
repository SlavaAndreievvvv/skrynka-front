import { Outlet } from 'react-router'
import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import { useSessionSnapshot } from '../../hooks/useSessionSnapshot.ts'
import { session } from '../../services.ts'
import styles from './VaultLayout.module.css'

const text = uk.vault

/** Frame of the unlocked app: who is signed in + lock; the page renders in <Outlet/>. */
export function VaultLayout() {
  const sessionSnapshot = useSessionSnapshot(session)

  async function handleLock() {
    try {
      await session.lock()
    } catch (error) {
      console.error('Failed to lock the vault', error)
    }
  }

  if (sessionSnapshot.status !== 'unlocked') return null
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <p className={styles.account}>{text.signedInAs(sessionSnapshot.email)}</p>
        <Button variant="secondary" onClick={handleLock}>
          {text.lockButton}
        </Button>
      </header>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  )
}
