import { useState } from 'react'
import type { LastEmailStore } from '#core/session/index.ts'
import { RegisterForm, type AuthSession } from '#features/auth/index.ts'

interface RegisterPageProps {
  session: AuthSession
  lastEmailStore: LastEmailStore
}

export const RegisterPage = ({ session, lastEmailStore }: RegisterPageProps) => {
  const [initialEmail] = useState(() => lastEmailStore.read())

  return (
    <RegisterForm session={session} lastEmailStore={lastEmailStore} initialEmail={initialEmail} />
  )
}
