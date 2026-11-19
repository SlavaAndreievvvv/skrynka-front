import type { ReactNode } from 'react'
import styles from './DialogBody.module.css'

interface DialogBodyProps {
  children: ReactNode
}

/** The scrolling part of a Dialog, between its title and DialogFooter. */
export function DialogBody({ children }: DialogBodyProps) {
  return <div className={styles.body}>{children}</div>
}
