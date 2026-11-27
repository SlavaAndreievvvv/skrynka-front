import {
  AccountOverview,
  LogoutButton,
  useSessionSnapshot,
  type AccountSession,
  type LogoutSession,
} from '#features/account/index.ts'
import { ChangePasswordForm, type PasswordChangeSession } from '#features/auth/index.ts'
import { BackupSection, type BackupSource } from '#features/backup/index.ts'
import { LanguageSwitcher } from '#features/language/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Section } from '#ui/Section/index.ts'
import styles from './ProfilePage.module.css'

interface ProfilePageProps {
  session: AccountSession & LogoutSession & PasswordChangeSession
  backupSource: BackupSource
}

export const ProfilePage = ({ session, backupSource }: ProfilePageProps) => {
  const sessionSnapshot = useSessionSnapshot(session)
  const messages = getMessages()

  if (sessionSnapshot.status !== 'unlocked') return null
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{messages.profile.title}</h1>
      <div className={styles.columns}>
        <div className={styles.column}>
          <AccountOverview session={session} />
          <Section title={messages.profile.languageTitle} icon="globe">
            <LanguageSwitcher />
          </Section>
        </div>
        <div className={styles.column}>
          <Section title={messages.profile.changePasswordTitle} icon="key">
            <ChangePasswordForm session={session} email={sessionSnapshot.email} />
          </Section>
          <BackupSection backupSource={backupSource} />
        </div>
      </div>
      <footer className={styles.foot}>
        <LogoutButton session={session} />
      </footer>
    </div>
  )
}
