import { createBrowserRouter, Navigate } from 'react-router'
import { ROUTE_PATHS } from '../config/routePaths.ts'
import { LoginPage } from '../pages/LoginPage/index.ts'
import { RegisterPage } from '../pages/RegisterPage/index.ts'
import { RouteGuard } from './routing/RouteGuard/index.ts'
import { VaultRoute } from './routing/VaultRoute/index.ts'
import { lastEmailStore, session } from './services.ts'

/** Route table. Pages receive their dependencies as props right here. */
export const router = createBrowserRouter([
  {
    path: ROUTE_PATHS.login,
    element: (
      <RouteGuard access="locked">
        <LoginPage session={session} lastEmailStore={lastEmailStore} />
      </RouteGuard>
    ),
  },
  {
    path: ROUTE_PATHS.register,
    element: (
      <RouteGuard access="locked">
        <RegisterPage session={session} lastEmailStore={lastEmailStore} />
      </RouteGuard>
    ),
  },
  {
    path: ROUTE_PATHS.vault,
    element: (
      <RouteGuard access="unlocked">
        <VaultRoute />
      </RouteGuard>
    ),
  },
  // Anything else (including "/") → the vault; the guard sends locked visitors to /login.
  { path: '*', element: <Navigate to={ROUTE_PATHS.vault} replace /> },
])
