import type { FocusEvent, FormEvent, ReactNode } from 'react'
import styles from './AuthForm.module.css'

interface AuthFormProps {
  title: string
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  /** Bubbles from every field: a field was left. */
  onBlur: (event: FocusEvent<HTMLFormElement>) => void
  /** Bubbles from every field: a value changed. */
  onChange: (event: FormEvent<HTMLFormElement>) => void
  children: ReactNode
}

/** Shared frame of the login and registration forms; validation messages are our own (noValidate). */
export function AuthForm({ title, onSubmit, onBlur, onChange, children }: AuthFormProps) {
  return (
    <form className={styles.form} onSubmit={onSubmit} onBlur={onBlur} onChange={onChange} noValidate>
      <h2 className={styles.title}>{title}</h2>
      {children}
    </form>
  )
}
