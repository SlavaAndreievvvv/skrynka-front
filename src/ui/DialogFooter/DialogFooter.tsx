import type { ReactNode } from 'react'
import styles from './DialogFooter.module.css'

interface DialogFooterProps {
  children: ReactNode
}

/** The action row at the bottom of a Dialog; stays visible while DialogBody scrolls. */
export function DialogFooter({ children }: DialogFooterProps) {
  return <div className={styles.footer}>{children}</div>
}
