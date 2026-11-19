import type { FocusEvent, FormEvent, ReactNode } from 'react'
import styles from './AuthForm.module.css'

interface AuthFormProps {
  /** Omitted when the surrounding card already has a title (profile). */
  title?: string
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onBlur: (event: FocusEvent<HTMLFormElement>) => void
  onChange: (event: FormEvent<HTMLFormElement>) => void
  children: ReactNode
}

export const AuthForm = ({ title, onSubmit, onBlur, onChange, children }: AuthFormProps) => {
  return (
    <form className={styles.form} onSubmit={onSubmit} onBlur={onBlur} onChange={onChange} noValidate>
      {title && <h2 className={styles.title}>{title}</h2>}
      {children}
    </form>
  )
}
