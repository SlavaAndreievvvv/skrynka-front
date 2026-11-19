import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useSessionSnapshot } from '#features/account/index.ts'
import { session } from '../../services.ts'
import { getRedirectPath, type RouteAccess } from '../routeAccess.ts'

interface RouteGuardProps {
  access: RouteAccess
  children: ReactNode
}

export const RouteGuard = ({ access, children }: RouteGuardProps) => {
  const sessionSnapshot = useSessionSnapshot(session)

  const redirectPath = getRedirectPath(access, sessionSnapshot.status)
  if (redirectPath) return <Navigate to={redirectPath} replace />
  return children
}
