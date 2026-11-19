import { AccountOverview, LogoutButton, type AccountSession, type LogoutSession } from '#features/account/index.ts'
import { BackupSection, type BackupSource } from '#features/backup/index.ts'
import { uk } from '#i18n/index.ts'
import styles from './ProfilePage.module.css'

interface ProfilePageProps {
  session: AccountSession & LogoutSession
  backupSource: BackupSource
}

/** /profile content: account, encryption, security, backup, logout. The frame comes from VaultLayout. */
export function ProfilePage({ session, backupSource }: ProfilePageProps) {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{uk.profile.title}</h1>
      <AccountOverview session={session} />
      <BackupSection backupSource={backupSource} />
      <div className={styles.logout}>
        <LogoutButton session={session} />
      </div>
    </div>
  )
}
