import { InvalidEntryError } from '../errors/invalid-entry-error.ts'

/** Plaintext of one entry — exists only in memory, encrypted before it leaves the browser. */
export interface VaultEntryData {
  name: string
  label: string
  value: string
  note?: string
}

export interface VaultEntry extends VaultEntryData {
  id: string
  createdAt: string
  updatedAt: string
}

/** Max length per field, in Unicode code points. */
export const ENTRY_FIELD_LIMITS = {
  name: 200,
  label: 50,
  value: 10_000,
  note: 5_000,
} as const

export type EntryField = keyof typeof ENTRY_FIELD_LIMITS

/**
 * Server limit for the base64 ciphertext. Field limits keep normal entries far
 * below it, but JSON escapes (e.g. "\u0001" = 6 bytes) can still exceed it,
 * so the encrypted size is checked once more after encryption.
 */
export const MAX_CIPHERTEXT_LENGTH = 100_000

const REQUIRED_FIELDS = ['name', 'label', 'value'] as const

function countCodePoints(text: string): number {
  return [...text].length
}

function assertFieldLength(field: EntryField, text: string): void {
  if (countCodePoints(text) > ENTRY_FIELD_LIMITS[field]) {
    throw new InvalidEntryError(field, 'too-long')
  }
}

/**
 * Normalizes a draft before encryption: trims name, label and note; drops an
 * empty note. The value is kept byte-for-byte — secrets may contain spaces.
 */
export function validateEntryData(draft: VaultEntryData): VaultEntryData {
  const note = draft.note === undefined ? '' : draft.note.trim()
  const normalized: VaultEntryData = {
    name: draft.name.trim(),
    label: draft.label.trim(),
    value: draft.value,
  }

  for (const field of REQUIRED_FIELDS) {
    if (normalized[field] === '') throw new InvalidEntryError(field, 'required')
    assertFieldLength(field, normalized[field])
  }
  if (note === '') return normalized

  assertFieldLength('note', note)
  return { ...normalized, note }
}
