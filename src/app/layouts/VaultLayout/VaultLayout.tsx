import { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router'
import { createAutoLock } from '#core/idle/index.ts'
import { LogoutButton, useLogout, useSessionSnapshot } from '#features/account/index.ts'
import { uk } from '#i18n/index.ts'
import { ROUTE_PATHS } from '../../router/routePaths.ts'
import { session } from '../../services.ts'
import styles from './VaultLayout.module.css'

const text = uk.profile

const VAULT_TABS = [
  { path: ROUTE_PATHS.vault, label: text.vaultTab },
  { path: ROUTE_PATHS.profile, label: text.profileTab },
] as const

/**
 * Frame of the unlocked app: navigation + logout; the page renders in
 * <Outlet/>. While it is shown, 5 minutes without activity log the user out.
 */
export function VaultLayout() {
  const sessionSnapshot = useSessionSnapshot(session)
  const logOut = useLogout(session)
  const isUnlocked = sessionSnapshot.status === 'unlocked'

  useEffect(() => {
    if (!isUnlocked) return undefined
    const autoLock = createAutoLock({ target: window, onIdle: logOut })
    autoLock.start()
    return () => autoLock.stop()
  }, [isUnlocked, logOut])

  if (!isUnlocked) return null
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <span className={styles.brand}>{uk.app.name}</span>
        <nav className={styles.tabs} aria-label={text.navLabel}>
          {VAULT_TABS.map((vaultTab) => (
            <NavLink key={vaultTab.path} to={vaultTab.path} className={styles.tab}>
              {vaultTab.label}
            </NavLink>
          ))}
        </nav>
        <LogoutButton session={session} />
      </header>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  )
}
