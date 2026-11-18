import { ApiError, type EntryPayload, type EntryRecord } from '../../api/index.ts'
import type { VaultApi } from '../services/vault.ts'

const ENTRIES_PATH = '/entries'

/** In-memory /entries backend. Records every payload it receives. */
export function createFakeVaultApi() {
  const records = new Map<string, EntryRecord>()
  const receivedPayloads: EntryPayload[] = []
  let nextFailureStatus: number | undefined

  function failIfRequested(path: string) {
    if (nextFailureStatus === undefined) return
    const status = nextFailureStatus
    nextFailureStatus = undefined
    throw new ApiError(status, path)
  }

  function requireRecord(id: string): EntryRecord {
    const record = records.get(id)
    if (!record) throw new ApiError(404, `${ENTRIES_PATH}/${id}`)
    return record
  }

  const api: VaultApi = {
    entries: {
      async list() {
        failIfRequested(ENTRIES_PATH)
        return [...records.values()]
      },
      async create(payload) {
        failIfRequested(ENTRIES_PATH)
        receivedPayloads.push(payload)
        const timestamp = new Date().toISOString()
        const record = { id: crypto.randomUUID(), ...payload, createdAt: timestamp, updatedAt: timestamp }
        records.set(record.id, record)
        return record
      },
      async update(id, payload) {
        receivedPayloads.push(payload)
        const updated = { ...requireRecord(id), ...payload, updatedAt: new Date().toISOString() }
        records.set(id, updated)
        return updated
      },
      async remove(id) {
        requireRecord(id)
        records.delete(id)
      },
    },
  }

  return {
    api,
    records,
    receivedPayloads,
    /** The next list/create call fails with this HTTP status. */
    failNextRequestWith: (status: number) => {
      nextFailureStatus = status
    },
  }
}
