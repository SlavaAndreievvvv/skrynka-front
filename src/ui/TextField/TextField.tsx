import { clsx } from 'clsx'
import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { Icon, type IconName } from '#ui/Icon/index.ts'
import styles from './TextField.module.css'

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  name: string
  error?: string
  isValid?: boolean
  hint?: string
  leadIcon?: IconName
  trailing?: ReactNode
}

/** Uncontrolled by default: forms read values via FormData on submit. */
export const TextField = ({
  label,
  name,
  error,
  isValid = false,
  hint,
  leadIcon,
  trailing,
  type = 'text',
  ...inputAttributes
}: TextFieldProps) => {
  const inputId = useId()
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`

  const isMarkedValid = !error && isValid
  const describedBy = clsx(hint && hintId, error && errorId)
  const fieldClassName = clsx(styles.field, error && styles.hasError, isMarkedValid && styles.isValid)
  return (
    <div className={fieldClassName}>
      <label className={styles.label} htmlFor={inputId}>
        {label}
      </label>
      <div className={styles.control}>
        {leadIcon && (
          <span className={styles.lead}>
            <Icon name={leadIcon} />
          </span>
        )}
        <input
          {...inputAttributes}
          id={inputId}
          name={name}
          type={type}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
        />
        {isMarkedValid && (
          <span className={styles.status}>
            <Icon name="check" />
          </span>
        )}
        {trailing}
      </div>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error}>
          <Icon name="alert" />
          {error}
        </p>
      )}
    </div>
  )
}
