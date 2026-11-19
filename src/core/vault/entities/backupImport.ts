import type { EntryPayload } from '#core/api/index.ts'
import type { KdfParams } from '#core/crypto/index.ts'
import type { VaultBackup } from './vaultBackup.ts'
import type { VaultEntryData } from './vaultEntry.ts'

/** A backup file larger than this is refused before it is read. */
export const MAX_BACKUP_BYTES = 25 * 1024 * 1024

/**
 * One POST /entries/import: the server accepts at most 500 entries and 4 MB;
 * ~3 MB leaves room for JSON overhead and stays under serverless limits.
 */
export const IMPORT_BATCH_LIMITS = { maxCount: 500, maxBytes: 3_000_000 } as const

/** `{"iv":"","ciphertext":""},` around the base64 values. */
const PAYLOAD_JSON_OVERHEAD = 32

export interface ImportBatchLimits {
  maxCount: number
  maxBytes: number
}

/** The backup was encrypted with the current key, so no password is needed to read it. */
export function isSameKdf(backup: VaultBackup, currentKdf: KdfParams): boolean {
  return backup.kdf.salt === currentKdf.kdfSalt && backup.kdf.iterations === currentKdf.kdfIterations
}

function buildEntryFingerprint(entryData: VaultEntryData): string {
  return JSON.stringify([entryData.name, entryData.label, entryData.value, entryData.note ?? ''])
}

/**
 * Skips entries identical (name, label, value, note) to one already in the
 * vault or earlier in the backup, so importing the same file twice adds nothing.
 */
export function findNewEntries(
  candidates: readonly VaultEntryData[],
  existing: readonly VaultEntryData[],
): { newEntries: VaultEntryData[]; duplicateCount: number } {
  const knownFingerprints = new Set(existing.map(buildEntryFingerprint))
  const newEntries: VaultEntryData[] = []
  for (const candidate of candidates) {
    const fingerprint = buildEntryFingerprint(candidate)
    if (knownFingerprints.has(fingerprint)) continue
    knownFingerprints.add(fingerprint)
    newEntries.push(candidate)
  }
  return { newEntries, duplicateCount: candidates.length - newEntries.length }
}

/** Splits encrypted entries into request-sized batches, keeping their order. */
export function splitIntoBatches(
  payloads: readonly EntryPayload[],
  limits: ImportBatchLimits = IMPORT_BATCH_LIMITS,
): EntryPayload[][] {
  const batches: EntryPayload[][] = []
  let batch: EntryPayload[] = []
  let batchBytes = 0
  for (const payload of payloads) {
    const payloadBytes = payload.iv.length + payload.ciphertext.length + PAYLOAD_JSON_OVERHEAD
    const isBatchFull = batch.length === limits.maxCount || batchBytes + payloadBytes > limits.maxBytes
    if (isBatchFull && batch.length > 0) {
      batches.push(batch)
      batch = []
      batchBytes = 0
    }
    batch.push(payload)
    batchBytes += payloadBytes
  }
  if (batch.length > 0) batches.push(batch)
  return batches
}
