import { createBrowserRouter, Navigate } from 'react-router'
import { LoginPage } from '#pages/LoginPage/index.ts'
import { ProfilePage } from '#pages/ProfilePage/index.ts'
import { RegisterPage } from '#pages/RegisterPage/index.ts'
import { VaultPage } from '#pages/VaultPage/index.ts'
import { AuthLayout } from '../layouts/AuthLayout/index.ts'
import { VaultLayout } from '../layouts/VaultLayout/index.ts'
import { lastEmailStore, secretClipboard, session, vault } from '../services.ts'
import { RouteGuard } from './RouteGuard/index.ts'
import { ROUTE_PATHS } from './routePaths.ts'

/**
 * Route table. Layout routes own the frame (header, tabs, lock button) and
 * render the page through <Outlet/>; pages only render their content and
 * receive dependencies as props right here.
 */
export const router = createBrowserRouter([
  {
    element: (
      <RouteGuard access="locked">
        <AuthLayout />
      </RouteGuard>
    ),
    children: [
      {
        path: ROUTE_PATHS.login,
        element: <LoginPage session={session} lastEmailStore={lastEmailStore} />,
      },
      {
        path: ROUTE_PATHS.register,
        element: <RegisterPage session={session} lastEmailStore={lastEmailStore} />,
      },
    ],
  },
  {
    element: (
      <RouteGuard access="unlocked">
        <VaultLayout />
      </RouteGuard>
    ),
    children: [
      { path: ROUTE_PATHS.vault, element: <VaultPage vault={vault} clipboard={secretClipboard} /> },
      { path: ROUTE_PATHS.profile, element: <ProfilePage session={session} backupSource={vault} /> },
    ],
  },
  // Anything else (including "/") → the vault; the guard sends locked visitors to /login.
  { path: '*', element: <Navigate to={ROUTE_PATHS.vault} replace /> },
])
