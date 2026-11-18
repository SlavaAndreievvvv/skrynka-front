import { VaultPage } from '../../../pages/VaultPage/index.ts'
import { useSessionSnapshot } from '../../hooks/useSessionSnapshot.ts'
import { session } from '../../services.ts'

/** Hands the unlocked session's data to the vault page (rendered inside RouteGuard). */
export function VaultRoute() {
  const sessionSnapshot = useSessionSnapshot(session)

  if (sessionSnapshot.status !== 'unlocked') return null
  return <VaultPage email={sessionSnapshot.email} onLock={session.lock} />
}
