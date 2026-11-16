import type { EntryRecord, KdfParamsResponse } from './contract.ts'
import { UnexpectedResponseError } from './errors/unexpected-response-error.ts'

/**
 * Minimal runtime checks of 2xx bodies: the client must not act on data of
 * the wrong shape. A mismatch throws UnexpectedResponseError for `path`.
 */

type JsonObject = Record<string, unknown>

const OK_STATUS = 200
const ENTRY_FIELDS = ['id', 'iv', 'ciphertext', 'createdAt', 'updatedAt'] as const

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null
}

function hasStringFields(value: JsonObject, fields: readonly string[]): boolean {
  return fields.every((field) => typeof value[field] === 'string')
}

export function parseAccessToken(body: unknown, path: string): string {
  if (!isJsonObject(body) || typeof body.accessToken !== 'string' || body.accessToken === '') {
    throw new UnexpectedResponseError(OK_STATUS, path)
  }
  return body.accessToken
}

export function parseKdfParams(body: unknown, path: string): KdfParamsResponse {
  if (!isJsonObject(body) || typeof body.kdfSalt !== 'string' || typeof body.kdfIterations !== 'number') {
    throw new UnexpectedResponseError(OK_STATUS, path)
  }
  return { kdfSalt: body.kdfSalt, kdfIterations: body.kdfIterations }
}

export function parseEntry(body: unknown, path: string): EntryRecord {
  if (!isJsonObject(body) || !hasStringFields(body, ENTRY_FIELDS)) {
    throw new UnexpectedResponseError(OK_STATUS, path)
  }
  const { id, iv, ciphertext, createdAt, updatedAt } = body as unknown as EntryRecord
  return { id, iv, ciphertext, createdAt, updatedAt }
}

export function parseEntries(body: unknown, path: string): EntryRecord[] {
  if (!Array.isArray(body)) throw new UnexpectedResponseError(OK_STATUS, path)
  return body.map((entry) => parseEntry(entry, path))
}
