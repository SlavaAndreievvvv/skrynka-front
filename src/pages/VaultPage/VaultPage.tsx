import {
  AddEntryButton,
  EntryList,
  EntrySearch,
  ExportBackupButton,
  VaultProvider,
  type EntryClipboard,
  type VaultStore,
} from '#features/vault/index.ts'
import styles from './VaultPage.module.css'

interface VaultPageProps {
  vault: VaultStore
  clipboard: EntryClipboard
}

/** /vault content. The frame (account, lock, auto-lock) comes from VaultLayout. */
export function VaultPage({ vault, clipboard }: VaultPageProps) {
  return (
    <VaultProvider vault={vault} clipboard={clipboard}>
      <div className={styles.page}>
        <div className={styles.toolbar}>
          <EntrySearch />
          <div className={styles.actions}>
            <AddEntryButton />
            <ExportBackupButton />
          </div>
        </div>
        <EntryList />
      </div>
    </VaultProvider>
  )
}
