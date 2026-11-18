import type { ReactNode } from 'react'
import { uk } from '../../../../i18n/index.ts'
import { AuthTabs } from '../AuthTabs/index.ts'
import styles from './AuthLayout.module.css'

interface AuthLayoutProps {
  children: ReactNode
}

/** Shared frame of /login and /register: app name, tabs, card. */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.appName}>{uk.app.name}</h1>
        <p className={styles.tagline}>{uk.app.tagline}</p>
      </header>
      <div className={styles.card}>
        <AuthTabs />
        {children}
      </div>
    </section>
  )
}
