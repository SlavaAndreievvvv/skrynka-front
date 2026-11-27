import { Outlet } from 'react-router'
import { LanguageSwitcher } from '#features/language/index.ts'
import { getMessages } from '#i18n/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { AuthTabs } from '../AuthTabs/index.ts'
import styles from './AuthLayout.module.css'

export const AuthLayout = () => {
  const messages = getMessages()

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <span className={styles.mark}>
          <Icon name="box" />
        </span>
        <h1 className={styles.appName}>{messages.app.name}</h1>
        <p className={styles.tagline}>{messages.app.tagline}</p>
      </header>
      <div className={styles.card}>
        <AuthTabs />
        <Outlet />
      </div>
      <LanguageSwitcher />
    </section>
  )
}
