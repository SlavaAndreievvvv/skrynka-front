import { buildEntryLink, maskUrlPassword, type VaultEntry } from '#core/vault/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { IconButton } from '#ui/IconButton/index.ts'
import styles from './EntryLogin.module.css'

interface EntryLoginProps {
  entry: Pick<VaultEntry, 'username' | 'url'>
  onCopyUsername: () => void
}

/** Username and website of a card. A website is a link only via buildEntryLink (security.md). */
export const EntryLogin = ({ entry, onCopyUsername }: EntryLoginProps) => {
  const text = getMessages().vault

  if (!entry.username && !entry.url) return null
  const entryLink = buildEntryLink(entry.url)
  const websiteText = entryLink ? null : maskUrlPassword(entry.url ?? '')
  return (
    <div className={styles.login}>
      {entry.username && (
        <span className={styles.username}>
          <Icon name="user" />
          <span className={styles.loginText}>{entry.username}</span>
          <IconButton icon="copy" label={text.copyUsername} size="sm" onClick={onCopyUsername} />
        </span>
      )}
      {entryLink && (
        <a className={styles.website} href={entryLink.href} target="_blank" rel="noopener noreferrer">
          <Icon name="globe" />
          <span className={styles.loginText}>{entryLink.host}</span>
          <span className={styles.visuallyHidden}>{text.opensInNewTab}</span>
        </a>
      )}
      {websiteText && (
        <span className={styles.website}>
          <Icon name="globe" />
          <span className={styles.loginText}>{websiteText}</span>
        </span>
      )}
    </div>
  )
}
