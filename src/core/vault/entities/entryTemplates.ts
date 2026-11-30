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

/** Names of a type's template fields, in the interface language (the core knows none). */
export type TemplateFieldNames = Readonly<Record<TemplateFieldKey, string>>

const ENV_TEMPLATE_KEY = 'env'

/** What the single `value` of a pre-fields entry was, by its type (the card used to label it so). */
const LEGACY_VALUE_KEYS: Readonly<Record<string, TemplateFieldKey>> = {
  password: 'password',
  wifi: 'password',
  card: 'cardNumber',
  'ssh-key': 'privateKey',
}

function toTemplateKey(label: string): string {
  return label.trim().toLowerCase()
}

export function getEntryTemplate(label: string): EntryTemplate {
  const templateKey = toTemplateKey(label)
  return Object.hasOwn(ENTRY_TEMPLATES, templateKey) ? ENTRY_TEMPLATES[templateKey] : DEFAULT_TEMPLATE
}

/** An env entry can be copied back as a `.env` file. */
export function isEnvLabel(label: string): boolean {
  return toTemplateKey(label) === ENV_TEMPLATE_KEY
}

/** The field key a pre-fields entry's `value` becomes: «Пароль» for a sign-in, «Значення» for an unknown type. */
export function getLegacyValueKey(label: string): TemplateFieldKey {
  const templateKey = toTemplateKey(label)
  return Object.hasOwn(LEGACY_VALUE_KEYS, templateKey) ? LEGACY_VALUE_KEYS[templateKey] : 'value'
}
