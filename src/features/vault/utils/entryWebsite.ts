import { buildEntryLink, maskUrlPassword, type EntryLink } from '#core/vault/index.ts'

/** The website under the entry's name: a link when it is safe to open, else text with any password masked. */
export interface EntryWebsite {
  text: string
  link?: EntryLink
}

export function buildEntryWebsite(url: string | undefined): EntryWebsite | null {
  if (!url) return null
  const link = buildEntryLink(url)
  if (link) return { text: link.host, link }
  return { text: maskUrlPassword(url) }
}
