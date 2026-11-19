import { clsx } from 'clsx'
import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import styles from './TextField.module.css'

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  name: string
  /** Shown under the field; also marks the input invalid for assistive tech. */
  error?: string
  /** Marks a checked, valid value (green frame); ignored while `error` is set. */
  isValid?: boolean
  hint?: string
  /** Rendered inside the field on the right (e.g. a show/hide button). */
  trailing?: ReactNode
}

/** Uncontrolled by default: forms read values via FormData on submit. */
export function TextField({
  label,
  name,
  error,
  isValid = false,
  hint,
  trailing,
  type = 'text',
  ...inputAttributes
}: TextFieldProps) {
  const inputId = useId()
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`

  const describedBy = clsx(hint && hintId, error && errorId)
  const controlClassName = clsx(styles.control, error && styles.invalid, !error && isValid && styles.valid)
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
      </label>
      <div className={controlClassName}>
        <input
          {...inputAttributes}
          id={inputId}
          name={name}
          type={type}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
        />
        {trailing}
      </div>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
