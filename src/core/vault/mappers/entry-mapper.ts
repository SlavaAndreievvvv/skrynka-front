import type { EntryRecord } from '../../api/index.ts'
import { readJsonObject, readOptionalString, readRequiredString } from '../../common/index.ts'
import type { VaultEntry, VaultEntryData } from '../entities/vault-entry.ts'
import { UnreadableEntryError } from '../errors/vault-errors.ts'

const toUnreadableEntryError = () => new UnreadableEntryError()

/** Boundary: decrypted JSON is checked before it becomes an entry. Unknown fields are dropped. */
export function parseEntryData(decrypted: unknown): VaultEntryData {
  const json = readJsonObject(decrypted, toUnreadableEntryError)
  const entryData: VaultEntryData = {
    name: readRequiredString(json, 'name', toUnreadableEntryError),
    label: readRequiredString(json, 'label', toUnreadableEntryError),
    value: readRequiredString(json, 'value', toUnreadableEntryError),
  }
  const note = readOptionalString(json, 'note', toUnreadableEntryError)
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
