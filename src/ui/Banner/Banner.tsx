import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { Icon, type IconName } from '#ui/Icon/index.ts'
import styles from './Banner.module.css'

type BannerTone = 'error' | 'warning' | 'success'

interface BannerProps {
  tone: BannerTone
  title?: string
  children?: ReactNode
  /** `alert` for errors that appear after an action, `status` for quiet confirmations. */
  role?: 'alert' | 'status'
}

const TONE_ICONS: Record<BannerTone, IconName> = {
  error: 'alert',
  warning: 'warning',
  success: 'check',
}

/** A tinted message box with an icon: form errors, warnings, confirmations. */
export function Banner({ tone, title, children, role }: BannerProps) {
  return (
    <div role={role} className={clsx(styles.banner, styles[tone])}>
      <Icon name={TONE_ICONS[tone]} className={styles.icon} />
      <div className={styles.body}>
        {title && <strong className={styles.title}>{title}</strong>}
        {children && <div className={styles.text}>{children}</div>}
      </div>
    </div>
  )
}
