import { useState } from 'react'
import type { LastEmailStore } from '#core/session/index.ts'
import { LoginForm, type AuthSession } from '#features/auth/index.ts'

interface LoginPageProps {
  session: AuthSession
  lastEmailStore: LastEmailStore
}

/** /login content; the frame is AuthLayout. After unlocking, the route guard opens /vault. */
export function LoginPage({ session, lastEmailStore }: LoginPageProps) {
  const [initialEmail] = useState(() => lastEmailStore.read())

  return <LoginForm session={session} lastEmailStore={lastEmailStore} initialEmail={initialEmail} />
}
