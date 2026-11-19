import { clsx } from 'clsx'
import { ICON_SHAPES, type IconName } from './iconShapes.tsx'
import styles from './Icon.module.css'

interface IconProps {
  name: IconName
  className?: string
}

/** Decorative: the meaning comes from visible text or the surrounding aria-label. */
export const Icon = ({ name, className }: IconProps) => {
  return (
    <svg className={clsx(styles.icon, className)} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {ICON_SHAPES[name]}
    </svg>
  )
}
