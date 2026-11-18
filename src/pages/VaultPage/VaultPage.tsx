import { uk } from '#i18n/index.ts'
import styles from './VaultPage.module.css'

/** /vault content. The frame (account, lock) comes from VaultLayout. Entries arrive in stage 9. */
export function VaultPage() {
  return <p className={styles.placeholder}>{uk.vault.entriesComingSoon}</p>
}
