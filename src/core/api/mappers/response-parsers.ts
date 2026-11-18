import {
  readJsonObject,
  readRequiredNumber,
  readRequiredString,
  type ErrorFactory,
} from '../../common/index.ts'
import type { EntryRecord, KdfParamsResponse } from '../dto/api-contract.ts'
import { UnexpectedResponseError } from '../errors/unexpected-response-error.ts'

/**
 * Minimal runtime checks of 2xx bodies: the client must not act on data of
 * the wrong shape. A mismatch throws UnexpectedResponseError for `path`.
 * Only contract fields are copied; anything extra is dropped.
 */

function buildUnexpectedResponseError(path: string): ErrorFactory {
  return () => new UnexpectedResponseError(path)
}

export function parseAccessToken(body: unknown, path: string): string {
  const toUnexpected = buildUnexpectedResponseError(path)
  const accessToken = readRequiredString(readJsonObject(body, toUnexpected), 'accessToken', toUnexpected)
  if (accessToken === '') throw toUnexpected()
  return accessToken
}

export function parseKdfParams(body: unknown, path: string): KdfParamsResponse {
  const toUnexpected = buildUnexpectedResponseError(path)
  const json = readJsonObject(body, toUnexpected)
  return {
    kdfSalt: readRequiredString(json, 'kdfSalt', toUnexpected),
    kdfIterations: readRequiredNumber(json, 'kdfIterations', toUnexpected),
  }
}

export function parseEntry(body: unknown, path: string): EntryRecord {
  const toUnexpected = buildUnexpectedResponseError(path)
  const json = readJsonObject(body, toUnexpected)
  return {
    id: readRequiredString(json, 'id', toUnexpected),
    iv: readRequiredString(json, 'iv', toUnexpected),
    ciphertext: readRequiredString(json, 'ciphertext', toUnexpected),
    createdAt: readRequiredString(json, 'createdAt', toUnexpected),
    updatedAt: readRequiredString(json, 'updatedAt', toUnexpected),
  }
}

export function parseEntries(body: unknown, path: string): EntryRecord[] {
  if (!Array.isArray(body)) throw new UnexpectedResponseError(path)
  return body.map((entryBody: unknown) => parseEntry(entryBody, path))
}
