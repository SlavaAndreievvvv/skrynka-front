import { NavLink } from 'react-router'
import { getMessages } from '#i18n/index.ts'
import { ROUTE_PATHS } from '../../router/routePaths.ts'
import styles from './AuthTabs.module.css'

export const AuthTabs = () => {
  const text = getMessages().auth
  const authTabs = [
    { path: ROUTE_PATHS.login, label: text.loginTab },
    { path: ROUTE_PATHS.register, label: text.registerTab },
  ]

  return (
    <nav className={styles.tabs} aria-label={text.modeSwitchLabel}>
      {authTabs.map((authTab) => (
        <NavLink key={authTab.path} to={authTab.path} className={styles.tab} replace>
          {authTab.label}
        </NavLink>
      ))}
    </nav>
  )
}
