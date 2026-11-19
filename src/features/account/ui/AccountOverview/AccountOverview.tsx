import { CLIPBOARD_CLEAR_MS } from '#core/clipboard/index.ts'
import { CIPHER, KDF_ALGORITHM } from '#core/crypto/index.ts'
import { IDLE_TIMEOUT_MS } from '#core/idle/index.ts'
import { formatInteger, uk } from '#i18n/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { KeyValueList } from '#ui/KeyValueList/index.ts'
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
  const accountItems = [{ term: text.emailLabel, value: sessionSnapshot.email }]
  const encryptionItems = [
    { term: text.kdfAlgorithmLabel, value: KDF_ALGORITHM },
    { term: text.kdfIterationsLabel, value: formatInteger(sessionSnapshot.kdf.kdfIterations) },
    { term: text.cipherLabel, value: CIPHER },
  ]
  return (
    <>
      <Section title={text.accountTitle} icon="user">
        <KeyValueList items={accountItems} />
        <p className={styles.note}>{text.recoveryNote}</p>
      </Section>
      <Section title={text.encryptionTitle} icon="lock">
        <KeyValueList items={encryptionItems} />
        <p className={styles.note}>{text.encryptionNote}</p>
      </Section>
      <Section title={text.securityTitle} icon="shield">
        <ul className={styles.facts}>
          <li className={styles.fact}>
            <Icon name="clock" />
            {text.autoLogoutNote(IDLE_TIMEOUT_MS / MS_PER_MINUTE)}
          </li>
          <li className={styles.fact}>
            <Icon name="copy" />
            {text.clipboardNote(CLIPBOARD_CLEAR_MS / MS_PER_SECOND)}
          </li>
        </ul>
      </Section>
    </>
  )
}
