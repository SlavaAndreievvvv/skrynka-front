/** Keys of template fields; their names come from i18n when a template fills a new entry. */
export type TemplateFieldKey =
  | 'value'
  | 'login'
  | 'password'
  | 'cardNumber'
  | 'cardholder'
  | 'expiry'
  | 'cvv'
  | 'pin'
  | 'networkName'
  | 'privateKey'
  | 'publicKey'
  | 'host'

/** The empty, named fields a new entry of a type starts with. */
export interface EntryTemplate {
  fields: readonly TemplateFieldKey[]
}

/** Any type without its own template: a single «Значення». */
const DEFAULT_TEMPLATE: EntryTemplate = { fields: ['value'] }

/** A template is picked by the entry's type (label). */
const ENTRY_TEMPLATES: Readonly<Record<string, EntryTemplate>> = {
  password: { fields: ['login', 'password'] },
  card: { fields: ['cardNumber', 'cardholder', 'expiry', 'cvv', 'pin'] },
  wifi: { fields: ['networkName', 'password'] },
  'ssh-key': { fields: ['privateKey', 'publicKey', 'host'] },
  env: { fields: [] },
}

export function getEntryTemplate(label: string): EntryTemplate {
  const templateKey = label.trim().toLowerCase()
  return Object.hasOwn(ENTRY_TEMPLATES, templateKey) ? ENTRY_TEMPLATES[templateKey] : DEFAULT_TEMPLATE
}
