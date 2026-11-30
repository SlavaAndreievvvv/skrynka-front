import { getMessages } from '#i18n/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { VisuallyHidden } from '#ui/VisuallyHidden/index.ts'
import { buildEntryWebsite } from '../../utils/entryDisplayRows.ts'
import styles from './EntryWebsite.module.css'

interface EntryWebsiteProps {
  url?: string
}

/** The entry's website under its name: a link only via buildEntryLink (security.md), else plain text. */
export const EntryWebsite = ({ url }: EntryWebsiteProps) => {
  const text = getMessages().vault

  const website = buildEntryWebsite(url)
  if (!website) return null
  const entryLink = website.link
  return (
    <p className={styles.website}>
      <Icon name="globe" />
      {entryLink ? (
        <a className={styles.link} href={entryLink.href} target="_blank" rel="noopener noreferrer">
          {website.text}
          <Icon name="external" />
          <VisuallyHidden>{text.opensInNewTab}</VisuallyHidden>
        </a>
      ) : (
        <span className={styles.text}>{website.text}</span>
      )}
    </p>
  )
}
