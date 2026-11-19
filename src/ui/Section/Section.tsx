import { useId, type ReactNode } from 'react'
import { Icon, type IconName } from '#ui/Icon/index.ts'
import styles from './Section.module.css'

interface SectionProps {
  title: string
  /** Decorative icon before the title. */
  icon?: IconName
  children: ReactNode
}

/** A titled card on a settings-like page; the title labels the region for assistive tech. */
export function Section({ title, icon, children }: SectionProps) {
  const titleId = useId()
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className={styles.head}>
        {icon && <Icon name={icon} className={styles.icon} />}
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
      </div>
      {children}
    </section>
  )
}
