import { useState } from 'react'
import type { LastEmailStore } from '../../core/session/index.ts'
import { AuthLayout, LoginForm, type AuthSession } from '../../features/auth/index.ts'

interface LoginPageProps {
  session: AuthSession
  lastEmailStore: LastEmailStore
}

/** /login — after a successful unlock the route guard moves the user to /vault. */
export function LoginPage({ session, lastEmailStore }: LoginPageProps) {
  const [initialEmail] = useState(() => lastEmailStore.read())

  return (
    <AuthLayout>
      <LoginForm session={session} lastEmailStore={lastEmailStore} initialEmail={initialEmail} />
    </AuthLayout>
  )
}
