import type { EntryRecord } from '#core/api/index.ts'
import { readJsonObject, readOptionalString, readRequiredString } from '#core/common/index.ts'
import { OPTIONAL_ENTRY_FIELDS, type VaultEntry, type VaultEntryData } from '../entities/vaultEntry.ts'
import { UnreadableEntryError } from '../errors/vaultErrors.ts'

const toUnreadableEntryError = () => new UnreadableEntryError()

/** Boundary: decrypted JSON is checked before it becomes an entry. Unknown fields are dropped. */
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
  return entryData
}

export function toVaultEntry(record: EntryRecord, entryData: VaultEntryData): VaultEntry {
  return {
    id: record.id,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    ...entryData,
  }
}
