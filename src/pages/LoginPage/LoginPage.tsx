import { useState } from 'react'
import type { LastEmailStore } from '#core/session/index.ts'
import { LoginForm, type AuthSession } from '#features/auth/index.ts'

interface LoginPageProps {
  session: AuthSession
  lastEmailStore: LastEmailStore
}

export const LoginPage = ({ session, lastEmailStore }: LoginPageProps) => {
  const [initialEmail] = useState(() => lastEmailStore.read())

  return <LoginForm session={session} lastEmailStore={lastEmailStore} initialEmail={initialEmail} />
}
