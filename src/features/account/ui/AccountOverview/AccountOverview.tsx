import { CLIPBOARD_CLEAR_MS } from '#core/clipboard/index.ts'
import { CIPHER, KDF_ALGORITHM } from '#core/crypto/index.ts'
import { IDLE_TIMEOUT_MS } from '#core/idle/index.ts'
import { formatInteger, uk } from '#i18n/index.ts'
import { Section } from '#ui/Section/index.ts'
import type { AccountSession } from '../../entities/accountTypes.ts'
import { useSessionSnapshot } from '../../hooks/useSessionSnapshot.ts'
import styles from './AccountOverview.module.css'

const text = uk.profile
const MS_PER_SECOND = 1000
const MS_PER_MINUTE = 60 * MS_PER_SECOND

interface AccountOverviewProps {
  session: AccountSession
}

/** Who is signed in and how the vault is protected. Reads only the session snapshot. */
export function AccountOverview({ session }: AccountOverviewProps) {
  const sessionSnapshot = useSessionSnapshot(session)

  if (sessionSnapshot.status !== 'unlocked') return null
  return (
    <>
      <Section title={text.accountTitle}>
        <dl className={styles.facts}>
          <dt>{text.emailLabel}</dt>
          <dd className={styles.email}>{sessionSnapshot.email}</dd>
        </dl>
        <p className={styles.note}>{text.recoveryNote}</p>
      </Section>
      <Section title={text.encryptionTitle}>
        <dl className={styles.facts}>
          <dt>{text.kdfAlgorithmLabel}</dt>
          <dd>{KDF_ALGORITHM}</dd>
          <dt>{text.kdfIterationsLabel}</dt>
          <dd>{formatInteger(sessionSnapshot.kdf.kdfIterations)}</dd>
          <dt>{text.cipherLabel}</dt>
          <dd>{CIPHER}</dd>
        </dl>
        <p className={styles.note}>{text.encryptionNote}</p>
      </Section>
      <Section title={text.securityTitle}>
        <ul className={styles.notes}>
          <li>{text.autoLogoutNote(IDLE_TIMEOUT_MS / MS_PER_MINUTE)}</li>
          <li>{text.clipboardNote(CLIPBOARD_CLEAR_MS / MS_PER_SECOND)}</li>
        </ul>
      </Section>
    </>
  )
}
