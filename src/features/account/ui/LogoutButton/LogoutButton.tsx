import { uk } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import type { LogoutSession } from '../../entities/accountTypes.ts'
import { useLogout } from '../../hooks/useLogout.ts'

interface LogoutButtonProps {
  session: LogoutSession
}

/** «Вийти»: the same action as the auto-logout after inactivity. */
export function LogoutButton({ session }: LogoutButtonProps) {
  const logOut = useLogout(session)
  return (
    <Button variant="ghostDanger" icon="logout" onClick={logOut}>
      {uk.profile.logoutButton}
    </Button>
  )
}
