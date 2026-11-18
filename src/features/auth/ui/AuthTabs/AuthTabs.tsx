import { NavLink } from 'react-router'
import { ROUTE_PATHS } from '../../../../config/routePaths.ts'
import { uk } from '../../../../i18n/index.ts'
import styles from './AuthTabs.module.css'

const AUTH_TABS = [
  { path: ROUTE_PATHS.login, label: uk.auth.loginTab },
  { path: ROUTE_PATHS.register, label: uk.auth.registerTab },
] as const

/** Login / registration switch. The active tab gets aria-current="page" from NavLink. */
export function AuthTabs() {
  return (
    <nav className={styles.tabs} aria-label={uk.auth.modeSwitchLabel}>
      {AUTH_TABS.map((authTab) => (
        <NavLink key={authTab.path} to={authTab.path} className={styles.tab} replace>
          {authTab.label}
        </NavLink>
      ))}
    </nav>
  )
}
