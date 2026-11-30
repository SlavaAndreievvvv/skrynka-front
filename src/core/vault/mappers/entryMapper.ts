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

const KNOWN_CUSTOM_FIELD_KEYS: ReadonlySet<string> = new Set(['name', 'value', 'isSecret'])

/** A field without the flag is treated as secret: hiding too much is the safe side. */
function readIsSecret(json: JsonObject): boolean {
  const { isSecret } = json
  if (isSecret === undefined) return true
  if (typeof isSecret !== 'boolean') throw toUnreadableEntryError()
  return isSecret
}

/** Unknown properties of a field (a newer version's) ride along in `extra`, like readPreservedFields. */
function parseCustomField(candidate: unknown): CustomField {
  const json = readJsonObject(candidate, toUnreadableEntryError)
  const field: CustomField = {
    name: readRequiredString(json, 'name', toUnreadableEntryError),
    value: readRequiredString(json, 'value', toUnreadableEntryError),
    isSecret: readIsSecret(json),
  }
  const extra = Object.fromEntries(Object.entries(json).filter(([key]) => !KNOWN_CUSTOM_FIELD_KEYS.has(key)))
  if (Object.keys(extra).length > 0) field.extra = extra
  return field
}

/** `undefined` for entries saved before custom fields existed. */
function readCustomFields(json: JsonObject): CustomField[] | undefined {
  const { fields } = json
  if (fields === undefined) return undefined
  if (!Array.isArray(fields)) throw toUnreadableEntryError()
  return fields.map(parseCustomField)
}

/** Boundary: decrypted JSON is checked before it becomes an entry. Unknown fields: see readPreservedFields. */
export function parseEntryData(decrypted: unknown): VaultEntryData {
  const json = readJsonObject(decrypted, toUnreadableEntryError)
  const entryData: VaultEntryData = {
    name: readRequiredString(json, 'name', toUnreadableEntryError),
    label: readRequiredString(json, 'label', toUnreadableEntryError),
    value: readRequiredString(json, 'value', toUnreadableEntryError),
  }
  // Entries saved before a field existed simply lack it.
  for (const field of OPTIONAL_ENTRY_FIELDS) {
    const fieldText = readOptionalString(json, field, toUnreadableEntryError)
    if (fieldText !== undefined) entryData[field] = fieldText
  }
  const fields = readCustomFields(json)
  if (fields) entryData.fields = fields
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
  const plaintext: JsonObject = { ...preservedFields, ...entryData }
  if (entryData.fields) plaintext.fields = entryData.fields.map(({ extra, ...field }) => ({ ...extra, ...field }))
  return plaintext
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
