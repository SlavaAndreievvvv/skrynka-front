import type { EntryRecord, KdfParamsResponse } from '../dto/api-contract.ts'
import { UnexpectedResponseError } from '../errors/unexpected-response-error.ts'

/**
 * Minimal runtime checks of 2xx bodies: the client must not act on data of
 * the wrong shape. A mismatch throws UnexpectedResponseError for `path`.
 */

type JsonObject = Record<string, unknown>

const ENTRY_FIELDS = ['id', 'iv', 'ciphertext', 'createdAt', 'updatedAt'] as const

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null
}

function hasStringFields<Field extends string>(
  json: JsonObject,
  fields: readonly Field[],
): json is JsonObject & Record<Field, string> {
  return fields.every((field) => typeof json[field] === 'string')
}

function hasNumberFields<Field extends string>(
  json: JsonObject,
  fields: readonly Field[],
): json is JsonObject & Record<Field, number> {
  return fields.every((field) => typeof json[field] === 'number')
}

export function parseAccessToken(body: unknown, path: string): string {
  if (!isJsonObject(body) || !hasStringFields(body, ['accessToken']) || body.accessToken === '') {
    throw new UnexpectedResponseError(path)
  }
  return body.accessToken
}

export function parseKdfParams(body: unknown, path: string): KdfParamsResponse {
  if (
    !isJsonObject(body) ||
    !hasStringFields(body, ['kdfSalt']) ||
    !hasNumberFields(body, ['kdfIterations'])
  ) {
    throw new UnexpectedResponseError(path)
  }
  return { kdfSalt: body.kdfSalt, kdfIterations: body.kdfIterations }
}

export function parseEntry(body: unknown, path: string): EntryRecord {
  if (!isJsonObject(body) || !hasStringFields(body, ENTRY_FIELDS)) {
    throw new UnexpectedResponseError(path)
  }
  const { id, iv, ciphertext, createdAt, updatedAt } = body
  return { id, iv, ciphertext, createdAt, updatedAt }
}

export function parseEntries(body: unknown, path: string): EntryRecord[] {
  if (!Array.isArray(body)) throw new UnexpectedResponseError(path)
  return body.map((entry: unknown) => parseEntry(entry, path))
}
