/** Public API of core/api. */
export { createApiClient, type ApiClient, type ApiClientOptions } from './services/api-client.ts'
export type {
  EntryPayload,
  EntryRecord,
  KdfParamsResponse,
  LoginRequest,
  RegisterRequest,
} from './dto/api-contract.ts'
export { ApiError, hasStatus } from './errors/api-error.ts'
export { HTTP_STATUS, type HttpStatus } from './entities/http-status.ts'
export { NetworkError } from './errors/network-error.ts'
export { SessionExpiredError } from './errors/session-expired-error.ts'
export { UnexpectedResponseError } from './errors/unexpected-response-error.ts'
export type { FetchFn } from './services/http-client.ts'
