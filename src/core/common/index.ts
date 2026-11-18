/**
 * Public API of core/common: domain-free helpers used by at least two core
 * modules. Depends on nothing else in core.
 */
export {
  isJsonObject,
  readJsonObject,
  readOptionalString,
  readRequiredNumber,
  readRequiredString,
  type ErrorFactory,
  type JsonObject,
} from './utils/json.ts'
