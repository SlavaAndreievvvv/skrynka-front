import {
  AccountOverview,
  LogoutButton,
  useSessionSnapshot,
  type AccountSession,
  type LogoutSession,
} from '#features/account/index.ts'
import { ChangePasswordForm, type PasswordChangeSession } from '#features/auth/index.ts'
import { BackupSection, type BackupSource } from '#features/backup/index.ts'
import { uk } from '#i18n/index.ts'
import { Section } from '#ui/Section/index.ts'
import styles from './ProfilePage.module.css'

interface ProfilePageProps {
  session: AccountSession & LogoutSession & PasswordChangeSession
  backupSource: BackupSource
}

/**
 * /profile content: account, encryption, security, password change, backup,
 * logout. The frame comes from VaultLayout.
 */
export function ProfilePage({ session, backupSource }: ProfilePageProps) {
  const sessionSnapshot = useSessionSnapshot(session)

  if (sessionSnapshot.status !== 'unlocked') return null
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{uk.profile.title}</h1>
      <AccountOverview session={session} />
      <Section title={uk.profile.changePasswordTitle}>
        <ChangePasswordForm session={session} email={sessionSnapshot.email} />
      </Section>
      <BackupSection backupSource={backupSource} />
      <div className={styles.logout}>
        <LogoutButton session={session} />
      </div>
    </div>
  )
}
