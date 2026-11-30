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
  /** Offers the username row (a sign-in); other types show it only when filled. */
  hasLogin: boolean
  fields: readonly TemplateField[]
}

/** Rows of the «Поля» list besides custom fields, in the order they are shown (the website sits by the type). */
export type BuiltInField = 'username' | 'value'

const DEFAULT_TEMPLATE: EntryTemplate = { valueKind: 'value', hasLogin: true, fields: [] }

/** A template is picked by the entry's type (label); any other type gets the default one. */
const ENTRY_TEMPLATES: Readonly<Record<string, EntryTemplate>> = {
  password: { valueKind: 'password', hasLogin: true, fields: [] },
  card: {
    valueKind: 'cardNumber',
    hasLogin: false,
    fields: [
      { key: 'cardholder', isSecret: false },
      { key: 'expiry', isSecret: false },
      { key: 'cvv', isSecret: true },
      { key: 'pin', isSecret: true },
    ],
  },
  wifi: { valueKind: 'password', hasLogin: false, fields: [{ key: 'networkName', isSecret: false }] },
  'ssh-key': {
    valueKind: 'privateKey',
    hasLogin: false,
    fields: [
      { key: 'publicKey', isSecret: false },
      { key: 'host', isSecret: false },
    ],
  },
  env: { valueKind: null, hasLogin: false, fields: [] },
}

export function getEntryTemplate(label: string): EntryTemplate {
  const templateKey = label.trim().toLowerCase()
  return Object.hasOwn(ENTRY_TEMPLATES, templateKey) ? ENTRY_TEMPLATES[templateKey] : DEFAULT_TEMPLATE
}

interface BuiltInFieldTexts {
  label: string
  username?: string
  value: string
}

const NONE_SHOWN: ReadonlySet<BuiltInField> = new Set()

/**
 * Which built-in rows the «Поля» list shows: the ones its type offers, plus any filled in (switching a sign-in
 * to «card» must not hide its username), plus `typedInto` — rows the user typed into while the form is open:
 * clearing one must not unmount the input under the cursor.
 */
export function getBuiltInFields(entry: BuiltInFieldTexts, typedInto = NONE_SHOWN): BuiltInField[] {
  const template = getEntryTemplate(entry.label)
  const isShown: Record<BuiltInField, boolean> = {
    username: template.hasLogin || Boolean(entry.username),
    value: template.valueKind !== null || entry.value !== '',
  }
  return (['username', 'value'] as const).filter((field) => isShown[field] || typedInto.has(field))
}
