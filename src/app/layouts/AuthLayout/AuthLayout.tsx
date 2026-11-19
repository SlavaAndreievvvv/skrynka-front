import { Outlet } from 'react-router'
import { uk } from '#i18n/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { AuthTabs } from '../AuthTabs/index.ts'
import styles from './AuthLayout.module.css'

/** Frame of /login and /register: mark, app name, tabs, card; the page renders in <Outlet/>. */
export function AuthLayout() {
  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <span className={styles.mark}>
          <Icon name="box" />
        </span>
        <h1 className={styles.appName}>{uk.app.name}</h1>
        <p className={styles.tagline}>{uk.app.tagline}</p>
      </header>
      <div className={styles.card}>
        <AuthTabs />
        <Outlet />
      </div>
    </section>
  )
}
