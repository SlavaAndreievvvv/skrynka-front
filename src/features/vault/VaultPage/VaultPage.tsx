import { uk } from '../../../i18n/index.ts'
import { Button } from '../../../ui/Button/index.ts'
import styles from './VaultPage.module.css'

interface VaultPageProps {
  email: string
  onLock: () => Promise<void>
}

const text = uk.vault

/** Minimal unlocked screen until stage 9 brings the entry list. */
export function VaultPage({ email, onLock }: VaultPageProps) {
  async function handleLock() {
    try {
      await onLock()
    } catch (error) {
      console.error('Failed to lock the vault', error)
    }
  }

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <p className={styles.account}>{text.signedInAs(email)}</p>
        <Button variant="secondary" onClick={handleLock}>
          {text.lockButton}
        </Button>
      </header>
      <p className={styles.placeholder}>{text.entriesComingSoon}</p>
    </section>
  )
}
