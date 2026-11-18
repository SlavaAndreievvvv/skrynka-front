import type { EntryRecord } from '../../api/index.ts'
import type { VaultEntry, VaultEntryData } from '../entities/vault-entry.ts'
import { UnreadableEntryError } from '../errors/vault-errors.ts'

function isOptionalString(fieldValue: unknown): fieldValue is string | undefined {
  return fieldValue === undefined || typeof fieldValue === 'string'
}

/** Boundary: decrypted JSON is checked before it becomes an entry. */
export function parseEntryData(decrypted: unknown): VaultEntryData {
  if (
    typeof decrypted !== 'object' ||
    decrypted === null ||
    !('name' in decrypted) ||
    typeof decrypted.name !== 'string' ||
    !('label' in decrypted) ||
    typeof decrypted.label !== 'string' ||
    !('value' in decrypted) ||
    typeof decrypted.value !== 'string'
  ) {
    throw new UnreadableEntryError()
  }
  const note = 'note' in decrypted ? decrypted.note : undefined
  if (!isOptionalString(note)) throw new UnreadableEntryError()

  const entryData: VaultEntryData = {
    name: decrypted.name,
    label: decrypted.label,
    value: decrypted.value,
  }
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
