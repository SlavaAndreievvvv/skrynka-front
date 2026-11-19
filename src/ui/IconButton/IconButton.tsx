import { clsx } from 'clsx'
import type { ButtonHTMLAttributes } from 'react'
import { Icon, type IconName } from '#ui/Icon/index.ts'
import styles from './IconButton.module.css'

type IconButtonTone = 'neutral' | 'danger'
type IconButtonSize = 'md' | 'sm'

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  icon: IconName
  /** The accessible name (and tooltip). Never put a secret here. */
  label: string
  tone?: IconButtonTone
  size?: IconButtonSize
}

/** A button that shows only an icon; `label` names it for screen readers and as a tooltip. */
export function IconButton({
  icon,
  label,
  tone = 'neutral',
  size = 'md',
  type = 'button',
  className,
  ...buttonAttributes
}: IconButtonProps) {
  const buttonClassName = clsx(
    styles.iconButton,
    tone === 'danger' && styles.danger,
    size === 'sm' && styles.small,
    className,
  )
  return (
    <button {...buttonAttributes} type={type} className={buttonClassName} aria-label={label} title={label}>
      <Icon name={icon} />
    </button>
  )
}
