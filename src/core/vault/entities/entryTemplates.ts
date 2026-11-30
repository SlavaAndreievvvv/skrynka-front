/** Keys of template fields; their names come from i18n when a template fills a new entry. */
export type TemplateFieldKey = 'cardholder' | 'expiry' | 'cvv' | 'pin' | 'networkName' | 'publicKey' | 'host'

/** What the main `value` holds; `null` — the entry has no main value (all data in custom fields). */
export type EntryValueKind = 'value' | 'password' | 'cardNumber' | 'privateKey'

export interface TemplateField {
  key: TemplateFieldKey
  isSecret: boolean
}

export interface EntryTemplate {
  valueKind: EntryValueKind | null
  fields: readonly TemplateField[]
}

const DEFAULT_TEMPLATE: EntryTemplate = { valueKind: 'value', fields: [] }

/** A template is picked by the entry's type (label); any other type gets the default one. */
const ENTRY_TEMPLATES: Readonly<Record<string, EntryTemplate>> = {
  password: { valueKind: 'password', fields: [] },
  card: {
    valueKind: 'cardNumber',
    fields: [
      { key: 'cardholder', isSecret: false },
      { key: 'expiry', isSecret: false },
      { key: 'cvv', isSecret: true },
      { key: 'pin', isSecret: true },
    ],
  },
  wifi: { valueKind: 'password', fields: [{ key: 'networkName', isSecret: false }] },
  'ssh-key': {
    valueKind: 'privateKey',
    fields: [
      { key: 'publicKey', isSecret: false },
      { key: 'host', isSecret: false },
    ],
  },
  env: { valueKind: null, fields: [] },
}

export function getEntryTemplate(label: string): EntryTemplate {
  const templateKey = label.trim().toLowerCase()
  return Object.hasOwn(ENTRY_TEMPLATES, templateKey) ? ENTRY_TEMPLATES[templateKey] : DEFAULT_TEMPLATE
}
