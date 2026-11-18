import { useState } from 'react'
import type { LastEmailStore } from '../../../core/session/index.ts'
import { uk } from '../../../i18n/index.ts'
import { AuthModeSwitch } from '../AuthModeSwitch/index.ts'
import styles from './AuthPage.module.css'
import type { AuthMode, AuthSession } from '../auth-types.ts'
import { LoginForm } from '../LoginForm/index.ts'
import { RegisterForm } from '../RegisterForm/index.ts'

interface AuthPageProps {
  session: AuthSession
  lastEmailStore: LastEmailStore
}

export function AuthPage({ session, lastEmailStore }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>('login')
  const [initialEmail] = useState(() => lastEmailStore.read())

  const formProps = { session, lastEmailStore, initialEmail }
  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.appName}>{uk.app.name}</h1>
        <p className={styles.tagline}>{uk.app.tagline}</p>
      </header>
      <div className={styles.card}>
        <AuthModeSwitch mode={mode} onChange={setMode} />
        {mode === 'login' ? <LoginForm {...formProps} /> : <RegisterForm {...formProps} />}
      </div>
    </section>
  )
}
