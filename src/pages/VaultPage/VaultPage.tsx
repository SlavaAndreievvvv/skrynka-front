import {
  AddEntryButton,
  EntryList,
  EntrySearch,
  LabelFilter,
  VaultProvider,
  type EntryClipboard,
  type VaultStore,
} from '#features/vault/index.ts'
import styles from './VaultPage.module.css'

interface VaultPageProps {
  vault: VaultStore
  clipboard: EntryClipboard
}

/** /vault content. The frame (navigation, auto-logout) comes from VaultLayout. */
export function VaultPage({ vault, clipboard }: VaultPageProps) {
  return (
    <VaultProvider vault={vault} clipboard={clipboard}>
      <div className={styles.page}>
        <div className={styles.toolbar}>
          <div className={styles.toolbarRow}>
            <EntrySearch />
            <div className={styles.add}>
              <AddEntryButton />
            </div>
          </div>
          <LabelFilter />
        </div>
        <EntryList />
      </div>
    </VaultProvider>
  )
}
