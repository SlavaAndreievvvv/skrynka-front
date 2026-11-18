import type { EntryRecord } from '../../api/index.ts'
import type { VaultEntry, VaultEntryData } from '../entities/vault-entry.ts'
import { UnreadableEntryError } from '../errors/vault-errors.ts'

type JsonObject = Record<string, unknown>

function isJsonObject(decrypted: unknown): decrypted is JsonObject {
  return typeof decrypted === 'object' && decrypted !== null && !Array.isArray(decrypted)
}

function readRequiredString(json: JsonObject, field: string): string {
  const fieldValue = json[field]
  if (typeof fieldValue !== 'string') throw new UnreadableEntryError()
  return fieldValue
}

function readOptionalString(json: JsonObject, field: string): string | undefined {
  const fieldValue = json[field]
  if (fieldValue === undefined) return undefined
  if (typeof fieldValue !== 'string') throw new UnreadableEntryError()
  return fieldValue
}

/** Boundary: decrypted JSON is checked before it becomes an entry. Unknown fields are dropped. */
export function parseEntryData(decrypted: unknown): VaultEntryData {
  if (!isJsonObject(decrypted)) throw new UnreadableEntryError()

  const entryData: VaultEntryData = {
    name: readRequiredString(decrypted, 'name'),
    label: readRequiredString(decrypted, 'label'),
    value: readRequiredString(decrypted, 'value'),
  }
  const note = readOptionalString(decrypted, 'note')
  return note === undefined ? entryData : { ...entryData, note }
}

export function toVaultEntry(record: EntryRecord, entryData: VaultEntryData): VaultEntry {
  return {
    id: record.id,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    ...entryData,
  }
}
