import type { EntryRecord } from '#core/api/index.ts'
import { readJsonObject, readOptionalString, readRequiredString, type JsonObject } from '#core/common/index.ts'
import type { CustomField } from '../entities/customFields.ts'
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

/**
 * Names for the fields an entry of the pre-fields format becomes: its `username` and its `value`.
 * In the interface language (the core knows none): the composition root passes them in.
 */
export interface LegacyFieldNames {
  username: string
  value: string
}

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

/** The pre-fields format kept a `username` and one `value`: they become the first fields (a backup of 2026-11). */
function readLegacyFields(json: JsonObject, legacyNames: LegacyFieldNames): CustomField[] {
  const username = readOptionalString(json, 'username', toUnreadableEntryError) ?? ''
  const value = readOptionalString(json, 'value', toUnreadableEntryError) ?? ''
  const legacyFields: CustomField[] = []
  if (username !== '') legacyFields.push({ name: legacyNames.username, value: username })
  if (value !== '') legacyFields.push({ name: legacyNames.value, value })
  return legacyFields
}

/** Boundary: decrypted JSON is checked before it becomes an entry. Unknown fields: see readPreservedFields. */
export function parseEntryData(decrypted: unknown, legacyNames: LegacyFieldNames): VaultEntryData {
  const json = readJsonObject(decrypted, toUnreadableEntryError)
  const entryData: VaultEntryData = {
    name: readRequiredString(json, 'name', toUnreadableEntryError),
    label: readRequiredString(json, 'label', toUnreadableEntryError),
    fields: [...readLegacyFields(json, legacyNames), ...readCustomFields(json)],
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

/** What gets encrypted: preserved top-level fields, then the known ones; field `extra` flattened back. */
export function toEntryPlaintext(entryData: VaultEntryData, preservedFields: PreservedEntryFields = {}): JsonObject {
  return {
    ...preservedFields,
    ...entryData,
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
