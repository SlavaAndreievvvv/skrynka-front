import { uk } from '../../../i18n/index.ts'
import type { AuthMode } from '../auth-types.ts'
import styles from './AuthModeSwitch.module.css'

interface AuthModeSwitchProps {
  mode: AuthMode
  onChange: (mode: AuthMode) => void
}

const MODE_LABELS: Record<AuthMode, string> = {
  login: uk.auth.loginTab,
  register: uk.auth.registerTab,
}

const MODES: readonly AuthMode[] = ['login', 'register']

export function AuthModeSwitch({ mode, onChange }: AuthModeSwitchProps) {
  return (
    <div className={styles.switch} role="group" aria-label={uk.auth.modeSwitchLabel}>
      {MODES.map((optionMode) => (
        <button
          key={optionMode}
          type="button"
          className={styles.option}
          aria-pressed={optionMode === mode}
          onClick={() => onChange(optionMode)}
        >
          {MODE_LABELS[optionMode]}
        </button>
      ))}
    </div>
  )
}
