import {
  buildEntryLink,
  getEntryTemplate,
  maskCardNumber,
  maskUrlPassword,
  type EntryLink,
  type EntryValueKind,
  type VaultEntry,
} from '#core/vault/index.ts'

/** One line of the card's field list: built-in (username, main value) or custom — all look alike. */
export interface EntryDisplayRow {
  /** Stable within one saved version of the entry: keys React and the reveal state. */
  key: string
  name: string
  value: string
  isSecret: boolean
  /** Shown instead of dots while a secret is hidden (a card number's last four digits). */
  hiddenText?: string
}

export interface EntryDisplayNames {
  username: string
  valueLabels: Readonly<Record<EntryValueKind, string>>
}

type DisplayedEntry = Pick<VaultEntry, 'label' | 'value' | 'username' | 'fields'>

function buildValueRow(entry: DisplayedEntry, names: EntryDisplayNames): EntryDisplayRow {
  const valueKind = getEntryTemplate(entry.label).valueKind
  const row: EntryDisplayRow = {
    key: 'value',
    name: names.valueLabels[valueKind ?? 'value'],
    value: entry.value,
    isSecret: true,
  }
  const cardMask = valueKind === 'cardNumber' ? maskCardNumber(entry.value) : null
  if (cardMask) row.hiddenText = cardMask
  return row
}

/** The card shows only what is filled in: username, main value, then the custom fields. */
export function buildEntryDisplayRows(entry: DisplayedEntry, names: EntryDisplayNames): EntryDisplayRow[] {
  const rows: EntryDisplayRow[] = []
  if (entry.username) {
    rows.push({ key: 'username', name: names.username, value: entry.username, isSecret: false })
  }
  if (entry.value !== '') rows.push(buildValueRow(entry, names))
  for (const [index, field] of (entry.fields ?? []).entries()) {
    rows.push({ key: `field-${index}`, name: field.name, value: field.value, isSecret: field.isSecret })
  }
  return rows
}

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
