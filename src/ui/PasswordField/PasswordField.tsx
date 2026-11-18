import { useState, type ComponentProps } from 'react'
import styles from './PasswordField.module.css'
import { TextField } from '#ui/TextField/index.ts'

interface PasswordFieldProps extends Omit<ComponentProps<typeof TextField>, 'type' | 'trailing'> {
  showLabel: string
  hideLabel: string
}

/**
 * TextField with a show/hide toggle. Only the visibility flag is React state;
 * the secret itself stays in the uncontrolled input.
 */
export function PasswordField({ showLabel, hideLabel, ...textFieldProps }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false)

  const toggleLabel = isVisible ? hideLabel : showLabel
  return (
    <TextField
      {...textFieldProps}
      type={isVisible ? 'text' : 'password'}
      spellCheck={false}
      autoCapitalize="off"
      trailing={
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setIsVisible((wasVisible) => !wasVisible)}
          aria-pressed={isVisible}
          aria-label={toggleLabel}
          title={toggleLabel}
        >
          {isVisible ? '🙈' : '👁'}
        </button>
      }
    />
  )
}
