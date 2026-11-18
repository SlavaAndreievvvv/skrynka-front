import type { LastEmailStore, Session } from '../../core/session/index.ts'

/** What the auth screens need from the session — passed in by App as props. */
export type AuthSession = Pick<Session, 'unlock' | 'register'>

export type AuthMode = 'login' | 'register'

export interface AuthFormProps {
  session: AuthSession
  lastEmailStore: LastEmailStore
  initialEmail: string
}
