import type { ReactNode } from 'react'
import styles from './KeyValueList.module.css'

export interface KeyValueItem {
  term: string
  value: ReactNode
}

interface KeyValueListProps {
  items: readonly KeyValueItem[]
}

/** Two aligned columns «назва — значення» (a <dl>); values in monospace. */
export function KeyValueList({ items }: KeyValueListProps) {
  return (
    <dl className={styles.list}>
      {items.map((item) => (
        <div key={item.term} className={styles.row}>
          <dt className={styles.term}>{item.term}</dt>
          <dd className={styles.value}>{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
