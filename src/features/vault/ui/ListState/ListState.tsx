import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { Icon, type IconName } from '#ui/Icon/index.ts'
import styles from './ListState.module.css'

interface ListStateProps {
  icon: IconName
  title: string
  description: string
  isBoxed?: boolean
  isDanger?: boolean
  children?: ReactNode
}

export const ListState = ({ icon, title, description, isBoxed = false, isDanger = false, children }: ListStateProps) => {
  return (
    <div className={clsx(styles.state, isBoxed && styles.boxed)}>
      <span className={clsx(styles.mark, isDanger && styles.danger)}>
        <Icon name={icon} />
      </span>
      <p className={styles.title}>{title}</p>
      <p className={styles.text}>{description}</p>
      {children}
    </div>
  )
}
