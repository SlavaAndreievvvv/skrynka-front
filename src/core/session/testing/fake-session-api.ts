import { ApiError, type LoginRequest, type RegisterRequest } from '../../api/index.ts'
import { VECTOR_V1 } from '../../crypto/testing/vector-v1.ts'
import type { SessionApi } from '../services/session.ts'

export interface ApiCall {
  method: 'prelogin' | 'register' | 'login' | 'logout'
  args: unknown[]
}

/**
 * Fake server for one account whose credentials are the shared crypto vector:
 * login succeeds only with the vector's authKey.
 */
export function createFakeSessionApi(
  options: {
    kdfIterations?: number
    beforeLogin?: () => void | Promise<void>
    /** Makes /auth/register fail with this HTTP status. */
    registerStatus?: number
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
    /** Simulates the API client giving up on refreshing the session. */
    expireSession: () => expire?.(),
  }
}
