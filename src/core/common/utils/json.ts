/**
 * Readers for untrusted JSON (server responses, decrypted payloads).
 * Each reader takes the caller's error factory: every module throws its own
 * domain error (UnexpectedResponseError, UnreadableEntryError, …).
 */

export type JsonObject = Record<string, unknown>
export type ErrorFactory = () => Error

export function isJsonObject(candidate: unknown): candidate is JsonObject {
  return typeof candidate === 'object' && candidate !== null && !Array.isArray(candidate)
}

export function readJsonObject(candidate: unknown, createError: ErrorFactory): JsonObject {
  if (!isJsonObject(candidate)) throw createError()
  return candidate
}

export function readRequiredString(json: JsonObject, field: string, createError: ErrorFactory): string {
  const fieldValue = json[field]
  if (typeof fieldValue !== 'string') throw createError()
  return fieldValue
}

export function readOptionalString(
  json: JsonObject,
  field: string,
  createError: ErrorFactory,
): string | undefined {
  if (json[field] === undefined) return undefined
  return readRequiredString(json, field, createError)
}

export function readRequiredNumber(json: JsonObject, field: string, createError: ErrorFactory): number {
  const fieldValue = json[field]
  if (typeof fieldValue !== 'number' || !Number.isFinite(fieldValue)) throw createError()
  return fieldValue
}
