import { useState } from 'react'
import type { LastEmailStore } from '#core/session/index.ts'
import { RegisterForm, type AuthSession } from '#features/auth/index.ts'

interface RegisterPageProps {
  session: AuthSession
  lastEmailStore: LastEmailStore
}

/** /register content; the frame is AuthLayout. After signing up, the route guard opens /vault. */
export function RegisterPage({ session, lastEmailStore }: RegisterPageProps) {
  const [initialEmail] = useState(() => lastEmailStore.read())

  return (
    <RegisterForm session={session} lastEmailStore={lastEmailStore} initialEmail={initialEmail} />
  )
}
