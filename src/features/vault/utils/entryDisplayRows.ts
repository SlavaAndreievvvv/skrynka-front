import {
  buildEntryLink,
  getEntryTemplate,
  maskCardNumber,
  maskUrlPassword,
  type EntryLink,
  type EntryValueKind,
  type VaultEntry,
} from '#core/vault/index.ts'

/** One line of the card's field list: built-in (username, value, website) or custom — all look alike. */
export interface EntryDisplayRow {
  /** Stable within one saved version of the entry: keys React and the reveal state. */
  key: string
  name: string
  /** What is shown in clear (a website: its host or the masked text). */
  value: string
  isSecret: boolean
  /** Shown instead of dots while a secret is hidden (a card number's last four digits). */
  hiddenText?: string
  /** A website that is safe to open (buildEntryLink). */
  link?: EntryLink
  isCopyable: boolean
}

export interface EntryDisplayNames {
  username: string
  url: string
  valueLabels: Readonly<Record<EntryValueKind, string>>
}

type DisplayedEntry = Pick<VaultEntry, 'label' | 'value' | 'username' | 'url' | 'fields'>

function buildValueRow(entry: DisplayedEntry, names: EntryDisplayNames): EntryDisplayRow {
  const valueKind = getEntryTemplate(entry.label).valueKind
  const row: EntryDisplayRow = {
    key: 'value',
    name: names.valueLabels[valueKind ?? 'value'],
    value: entry.value,
    isSecret: true,
    isCopyable: true,
  }
  const cardMask = valueKind === 'cardNumber' ? maskCardNumber(entry.value) : null
  if (cardMask) row.hiddenText = cardMask
  return row
}

/** A website is a link when safe, else text with any password in it masked; it is opened, not copied. */
function buildWebsiteRow(url: string, name: string): EntryDisplayRow {
  const link = buildEntryLink(url)
  if (link) return { key: 'url', name, value: link.host, isSecret: false, link, isCopyable: false }
  return { key: 'url', name, value: maskUrlPassword(url), isSecret: false, isCopyable: false }
}

/** The card shows only what is filled in: username, main value, website, then the custom fields. */
export function buildEntryDisplayRows(entry: DisplayedEntry, names: EntryDisplayNames): EntryDisplayRow[] {
  const rows: EntryDisplayRow[] = []
  if (entry.username) {
    rows.push({ key: 'username', name: names.username, value: entry.username, isSecret: false, isCopyable: true })
  }
  if (entry.value !== '') rows.push(buildValueRow(entry, names))
  if (entry.url) rows.push(buildWebsiteRow(entry.url, names.url))
  for (const [index, field] of (entry.fields ?? []).entries()) {
    rows.push({ key: `field-${index}`, name: field.name, value: field.value, isSecret: field.isSecret, isCopyable: true })
  }
  return rows
}
