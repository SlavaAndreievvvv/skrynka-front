import type { ReactNode } from 'react'
import styles from './VisuallyHidden.module.css'

/** Text for screen readers only (a field name the layout already shows another way, «opens a new tab»). */
export const VisuallyHidden = ({ children }: { children: ReactNode }) => {
  return <span className={styles.visuallyHidden}>{children}</span>
}
