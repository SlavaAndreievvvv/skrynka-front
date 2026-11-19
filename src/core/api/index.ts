/** Public API of core/api. */
export { createApiClient, type ApiClient, type ApiClientOptions } from './services/apiClient.ts'
export type {
  ChangePasswordRequest,
  EntryPayload,
  EntryRecord,
  KdfParamsResponse,
  LoginRequest,
  ReencryptedEntry,
  RegisterRequest,
} from './dto/apiContract.ts'
export { ApiError, hasStatus } from './errors/apiError.ts'
export { HTTP_STATUS, type HttpStatus } from './entities/httpStatus.ts'
export { NetworkError } from './errors/networkError.ts'
export { SessionExpiredError } from './errors/sessionExpiredError.ts'
export { UnexpectedResponseError } from './errors/unexpectedResponseError.ts'
export type { FetchFn } from './services/httpClient.ts'
