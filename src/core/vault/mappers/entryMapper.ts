import type { EntryRecord } from '#core/api/index.ts'
import { readJsonObject, readOptionalString, readRequiredString, type JsonObject } from '#core/common/index.ts'
import type { CustomField } from '../entities/customFields.ts'
import { getLegacyValueKey, type TemplateFieldNames } from '../entities/entryTemplates.ts'
import {
  KNOWN_ENTRY_FIELDS,
  OPTIONAL_ENTRY_FIELDS,
  type PreservedEntryFields,
  type StoredEntryData,
  type VaultEntry,
  type VaultEntryData,
} from '../entities/vaultEntry.ts'
import { UnreadableEntryError } from '../errors/vaultErrors.ts'

const toUnreadableEntryError = () => new UnreadableEntryError()

/** `isSecret` came from a short-lived format where fields could be visible; every field is secret now. */
const KNOWN_CUSTOM_FIELD_KEYS: ReadonlySet<string> = new Set(['name', 'value', 'isSecret'])

/** Unknown properties of a field (a newer version's) ride along in `extra`, like readPreservedFields. */
function parseCustomField(candidate: unknown): CustomField {
  const json = readJsonObject(candidate, toUnreadableEntryError)
  const field: CustomField = {
    name: readRequiredString(json, 'name', toUnreadableEntryError),
    value: readRequiredString(json, 'value', toUnreadableEntryError),
  }
  const extra = Object.fromEntries(Object.entries(json).filter(([key]) => !KNOWN_CUSTOM_FIELD_KEYS.has(key)))
  if (Object.keys(extra).length > 0) field.extra = extra
  return field
}

function readCustomFields(json: JsonObject): CustomField[] {
  const { fields } = json
  if (fields === undefined) return []
  if (!Array.isArray(fields)) throw toUnreadableEntryError()
  return fields.map(parseCustomField)
}

/**
 * The pre-fields format kept a `username` and one `value`: they become the first fields (a backup of 2026-11),
 * named the way the card used to label them («Логін», «Пароль» / «Номер картки» / … by type).
 */
function readLegacyFields(json: JsonObject, label: string, fieldNames: TemplateFieldNames): CustomField[] {
  const username = readOptionalString(json, 'username', toUnreadableEntryError) ?? ''
  const value = readOptionalString(json, 'value', toUnreadableEntryError) ?? ''
  const legacyFields: CustomField[] = []
  if (username !== '') legacyFields.push({ name: fieldNames.login, value: username })
  if (value !== '') legacyFields.push({ name: fieldNames[getLegacyValueKey(label)], value })
  return legacyFields
}

/** Boundary: decrypted JSON is checked before it becomes an entry. Unknown fields: see readPreservedFields. */
export function parseEntryData(decrypted: unknown, fieldNames: TemplateFieldNames): VaultEntryData {
  const json = readJsonObject(decrypted, toUnreadableEntryError)
  const label = readRequiredString(json, 'label', toUnreadableEntryError)
  const entryData: VaultEntryData = {
    name: readRequiredString(json, 'name', toUnreadableEntryError),
    label,
    fields: [...readLegacyFields(json, label, fieldNames), ...readCustomFields(json)],
  }
  // Entries saved before a field existed simply lack it.
  for (const field of OPTIONAL_ENTRY_FIELDS) {
    const fieldText = readOptionalString(json, field, toUnreadableEntryError)
    if (fieldText !== undefined) entryData[field] = fieldText
  }
  return entryData
}

/**
 * Fields a newer app version saved: an older tab that edits the entry must not erase them.
 * They come from our own authenticated ciphertext and are only ever re-encrypted, never shown.
 */
export function readPreservedFields(decrypted: unknown): PreservedEntryFields {
  const json = readJsonObject(decrypted, toUnreadableEntryError)
  return Object.fromEntries(Object.entries(json).filter(([field]) => !KNOWN_ENTRY_FIELDS.has(field)))
}

/**
 * The previous format required a string `value`: an empty one keeps new entries readable by a tab that still
 * runs it (or after a rollback) — it shows them without their fields instead of counting them unreadable.
 */
const LEGACY_READER_VALUE = ''

/** What gets encrypted: preserved top-level fields, then the known ones; field `extra` flattened back. */
export function toEntryPlaintext(entryData: VaultEntryData, preservedFields: PreservedEntryFields = {}): JsonObject {
  return {
    ...preservedFields,
    ...entryData,
    value: LEGACY_READER_VALUE,
    fields: entryData.fields.map(({ extra, ...field }) => ({ ...extra, ...field })),
  }
}

/** Known fields + preserved ones; `preservedFields` only when there are any. */
export function toStoredEntryData(entryData: VaultEntryData, preservedFields: PreservedEntryFields = {}): StoredEntryData {
  if (Object.keys(preservedFields).length === 0) return entryData
  return { ...entryData, preservedFields }
}

export function toVaultEntry(
  record: EntryRecord,
  entryData: VaultEntryData,
  preservedFields: PreservedEntryFields = {},
): VaultEntry {
  return {
    id: record.id,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    ...toStoredEntryData(entryData, preservedFields),
  }
}
