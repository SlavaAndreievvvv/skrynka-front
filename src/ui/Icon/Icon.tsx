import { clsx } from 'clsx'
import { ICON_SHAPES, type IconName } from './iconShapes.tsx'
import styles from './Icon.module.css'

interface IconProps {
  name: IconName
  className?: string
}

/**
 * Decorative by default (aria-hidden): the meaning always comes from visible
 * text or from the aria-label of the button around the icon.
 */
export function Icon({ name, className }: IconProps) {
  return (
    <svg className={clsx(styles.icon, className)} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {ICON_SHAPES[name]}
    </svg>
  )
}
