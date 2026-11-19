import type { LastEmailStore, Session } from '#core/session/index.ts'

/** What the auth screens need from the session — passed down as props. */
export type AuthSession = Pick<Session, 'unlock' | 'register'>

/** What the profile's password change needs from the session. */
export type PasswordChangeSession = Pick<Session, 'changeMasterPassword'>

export interface CredentialsFormProps {
  session: AuthSession
  lastEmailStore: LastEmailStore
  initialEmail: string
}
