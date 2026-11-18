import { useState } from 'react'
import type { LastEmailStore } from '../../core/session/index.ts'
import { AuthLayout, RegisterForm, type AuthSession } from '../../features/auth/index.ts'

interface RegisterPageProps {
  session: AuthSession
  lastEmailStore: LastEmailStore
}

/** /register — after a successful sign-up the route guard moves the user to /vault. */
export function RegisterPage({ session, lastEmailStore }: RegisterPageProps) {
  const [initialEmail] = useState(() => lastEmailStore.read())

  return (
    <AuthLayout>
      <RegisterForm session={session} lastEmailStore={lastEmailStore} initialEmail={initialEmail} />
    </AuthLayout>
  )
}
