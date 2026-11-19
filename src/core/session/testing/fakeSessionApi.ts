import {
  ApiError,
  type ChangePasswordRequest,
  type EntryRecord,
  type LoginRequest,
  type RegisterRequest,
} from '#core/api/index.ts'
import { VECTOR_V1 } from '#core/crypto/testing/vectorV1.ts'
import type { SessionApi } from '../services/session.ts'

export interface ApiCall {
  method: 'prelogin' | 'register' | 'login' | 'logout' | 'listEntries' | 'changePassword'
  args: unknown[]
}

/**
 * Fake server for one account whose credentials are the shared crypto vector:
 * login succeeds only with the vector's authKey.
 */
export function createFakeSessionApi(
  options: {
    kdfIterations?: number
    beforeLogin?: () => Promise<void>
    /** Makes /auth/register fail with this HTTP status. */
    registerStatus?: number
    /** What GET /entries returns. */
    entryRecords?: EntryRecord[]
    beforeChangePassword?: () => Promise<void>
    /** Makes /account/password fail with this HTTP status. */
    changePasswordStatus?: number
  } = {},
) {
  const calls: ApiCall[] = []
  let expire: (() => void) | undefined

  const api: SessionApi = {
    auth: {
      async prelogin(email: string) {
        calls.push({ method: 'prelogin', args: [email] })
        return {
          kdfSalt: VECTOR_V1.kdfSalt,
          kdfIterations: options.kdfIterations ?? VECTOR_V1.kdfIterations,
        }
      },
      async register(request: RegisterRequest) {
        calls.push({ method: 'register', args: [request] })
        if (options.registerStatus) throw new ApiError(options.registerStatus, '/auth/register')
      },
      async login(request: LoginRequest) {
        calls.push({ method: 'login', args: [request] })
        await options.beforeLogin?.()
        if (request.authKey !== VECTOR_V1.authKey) throw new ApiError(401, '/auth/login')
      },
      async logout() {
        calls.push({ method: 'logout', args: [] })
      },
    },
    account: {
      async changePassword(request: ChangePasswordRequest) {
        calls.push({ method: 'changePassword', args: [request] })
        await options.beforeChangePassword?.()
        if (options.changePasswordStatus) {
          throw new ApiError(options.changePasswordStatus, '/account/password')
        }
      },
    },
    entries: {
      async list() {
        calls.push({ method: 'listEntries', args: [] })
        return options.entryRecords ?? []
      },
    },
    onSessionExpired(listener) {
      expire = listener
      return () => {
        expire = undefined
      }
    },
  }

  return {
    api,
    calls,
    methods: () => calls.map((c) => c.method),
    /** The request /account/password received (the last one). */
    changePasswordRequest: () =>
      calls.filter((c) => c.method === 'changePassword').at(-1)?.args[0] as ChangePasswordRequest | undefined,
    /** Simulates the API client giving up on refreshing the session. */
    expireSession: () => expire?.(),
  }
}
