import type { ReactNode } from 'react'
import styles from './DialogFooter.module.css'

interface DialogFooterProps {
  children: ReactNode
}

export const DialogFooter = ({ children }: DialogFooterProps) => {
  return <div className={styles.footer}>{children}</div>
}
