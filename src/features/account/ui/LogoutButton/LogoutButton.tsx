import { getMessages } from '#i18n/index.ts'
import { Button } from '#ui/Button/index.ts'
import type { LogoutSession } from '../../entities/accountTypes.ts'
import { useLogout } from '../../hooks/useLogout.ts'

interface LogoutButtonProps {
  session: LogoutSession
}

export const LogoutButton = ({ session }: LogoutButtonProps) => {
  const logOut = useLogout(session)
  const messages = getMessages()

  return (
    <Button variant="ghostDanger" icon="logout" onClick={logOut}>
      {messages.profile.logoutButton}
    </Button>
  )
}
