import { clsx } from 'clsx'
import type { ButtonHTMLAttributes } from 'react'
import { Icon, type IconName } from '#ui/Icon/index.ts'
import styles from './Button.module.css'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
type ButtonSize = 'md' | 'sm'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Shown before the label (decorative: the label carries the meaning). */
  icon?: IconName
  /** Disables the button and shows a spinner + `busyLabel` instead of the children. */
  isBusy?: boolean
  busyLabel?: string
}

/** `type` defaults to "button": only an explicit `type="submit"` submits a form. */
export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  isBusy = false,
  busyLabel,
  type = 'button',
  disabled,
  className,
  children,
  ...buttonAttributes
}: ButtonProps) {
  const buttonClassName = clsx(styles.button, styles[variant], size === 'sm' && styles.small, className)
  const isShowingBusyLabel = isBusy && busyLabel !== undefined
  return (
    <button
      {...buttonAttributes}
      type={type}
      className={buttonClassName}
      disabled={disabled || isBusy}
      aria-busy={isBusy}
    >
      {isBusy && <span className={styles.spinner} aria-hidden="true" />}
      {!isBusy && icon && <Icon name={icon} />}
      {isShowingBusyLabel ? busyLabel : children}
    </button>
  )
}
