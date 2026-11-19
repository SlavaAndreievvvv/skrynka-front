import { clsx } from 'clsx'
import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

type ButtonVariant = 'primary' | 'secondary' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  /** Disables the button and shows `busyLabel` instead of the children. */
  isBusy?: boolean
  busyLabel?: string
}

/** `type` defaults to "button": only an explicit `type="submit"` submits a form. */
export function Button({
  variant = 'primary',
  isBusy = false,
  busyLabel,
  type = 'button',
  disabled,
  className,
  children,
  ...buttonAttributes
}: ButtonProps) {
  const buttonClassName = clsx(styles.button, styles[variant], className)
  return (
    <button
      {...buttonAttributes}
      type={type}
      className={buttonClassName}
      disabled={disabled || isBusy}
      aria-busy={isBusy}
    >
      {isBusy && busyLabel ? busyLabel : children}
    </button>
  )
}
