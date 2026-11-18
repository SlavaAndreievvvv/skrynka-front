import { AuthPage } from '../features/auth/index.ts'
import { VaultPage } from '../features/vault/index.ts'
import { lastEmailStore, session } from './services.ts'
import { useSessionSnapshot } from './use-session-snapshot.ts'

/** Locked → AuthPage, unlocked → VaultPage. Dependencies go down as props. */
export default function App() {
  const sessionSnapshot = useSessionSnapshot(session)

  if (sessionSnapshot.status === 'unlocked') {
    return <VaultPage email={sessionSnapshot.email} onLock={session.lock} />
  }
  return <AuthPage session={session} lastEmailStore={lastEmailStore} />
}
