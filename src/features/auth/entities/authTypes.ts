import type { LastEmailStore, Session } from '#core/session/index.ts'

export type AuthSession = Pick<Session, 'unlock' | 'register'>

export type PasswordChangeSession = Pick<Session, 'changeMasterPassword'>

export interface CredentialsFormProps {
  session: AuthSession
  lastEmailStore: LastEmailStore
  initialEmail: string
}
