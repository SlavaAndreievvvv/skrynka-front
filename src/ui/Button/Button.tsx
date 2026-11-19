import { clsx } from 'clsx'
import type { ButtonHTMLAttributes } from 'react'
import { Icon, type IconName } from '#ui/Icon/index.ts'
import styles from './Button.module.css'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'ghostDanger'
type ButtonSize = 'md' | 'sm'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Shown before the label (decorative: the label carries the meaning). */
  icon?: IconName
  /** The other text this button can switch to (e.g. «Сховати» for «Показати»): its width is reserved. */
  reservedLabel?: string
  /** Disables the button and shows a spinner + `busyLabel` instead of the children. */
  isBusy?: boolean
  busyLabel?: string
}

/**
 * `type` defaults to "button": only an explicit `type="submit"` submits a form.
 * Every text the button can show sits in the same grid cell (hidden ones keep
 * their space), so the button is as wide as the longest one and never jumps
 * when its text changes.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  reservedLabel,
  isBusy = false,
  busyLabel,
  type = 'button',
  disabled,
  className,
  children,
  ...buttonAttributes
}: ButtonProps) {
  const buttonClassName = clsx(styles.button, styles[variant], size === 'sm' && styles.small, className)
  const iconElement = icon && <Icon name={icon} />
  // Only a button that can be busy reserves room for the spinner.
  const canBeBusy = isBusy || busyLabel !== undefined
  return (
    <button
      {...buttonAttributes}
      type={type}
      className={buttonClassName}
      disabled={disabled || isBusy}
      aria-busy={isBusy}
    >
      <span className={styles.layers}>
        <span className={styles.layer} aria-hidden={isBusy}>
          {iconElement}
          {children}
        </span>
        {reservedLabel !== undefined && (
          <span className={styles.layer} aria-hidden="true">
            {iconElement}
            {reservedLabel}
          </span>
        )}
        {canBeBusy && (
          <span className={styles.layer} aria-hidden={!isBusy}>
            <span className={styles.spinner} />
            {busyLabel ?? children}
          </span>
        )}
      </span>
    </button>
  )
}
