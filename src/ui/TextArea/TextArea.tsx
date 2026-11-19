import { clsx } from 'clsx'
import { useId, type TextareaHTMLAttributes } from 'react'
import styles from './TextArea.module.css'

interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string
  name: string
  /** Shown under the field; also marks it invalid for assistive tech. */
  error?: string
  /** Marks a checked, valid value (green frame); ignored while `error` is set. */
  isValid?: boolean
  hint?: string
  /** Monospace text, e.g. for keys and tokens. */
  isMonospace?: boolean
}

/** Multi-line counterpart of TextField: same label, hint and error layout. */
export function TextArea({
  label,
  name,
  error,
  isValid = false,
  hint,
  isMonospace = false,
  className,
  ...textareaAttributes
}: TextAreaProps) {
  const textareaId = useId()
  const hintId = `${textareaId}-hint`
  const errorId = `${textareaId}-error`

  const describedBy = clsx(hint && hintId, error && errorId)
  const textareaClassName = clsx(
    styles.textarea,
    isMonospace && styles.monospace,
    !error && isValid && styles.valid,
    className,
  )
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={textareaId}>
        {label}
      </label>
      <textarea
        {...textareaAttributes}
        id={textareaId}
        name={name}
        className={textareaClassName}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
      />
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
