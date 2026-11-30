import { clsx } from 'clsx'
import { useId, type TextareaHTMLAttributes } from 'react'
import { Icon } from '#ui/Icon/index.ts'
import { VisuallyHidden } from '#ui/VisuallyHidden/index.ts'
import styles from './TextArea.module.css'

interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string
  name: string
  error?: string
  isValid?: boolean
  hint?: string
  isMonospace?: boolean
  /** For screen readers only, when something visible already names the field (a custom field's name). */
  isLabelHidden?: boolean
}

/** A visible label, or one for screen readers only that keeps no box (see labelHidden). */
const renderLabel = (label: string, isLabelHidden: boolean, textareaId: string) => (
  <label className={isLabelHidden ? styles.labelHidden : styles.label} htmlFor={textareaId}>
    {isLabelHidden ? <VisuallyHidden>{label}</VisuallyHidden> : label}
  </label>
)

export const TextArea = ({
  label,
  name,
  error,
  isValid = false,
  hint,
  isMonospace = false,
  isLabelHidden = false,
  className,
  ...textareaAttributes
}: TextAreaProps) => {
  const textareaId = useId()
  const hintId = `${textareaId}-hint`
  const errorId = `${textareaId}-error`

  const describedBy = clsx(hint && hintId, error && errorId)
  const textareaClassName = clsx(styles.textarea, isMonospace && styles.monospace, className)
  const fieldClassName = clsx(styles.field, error && styles.hasError, !error && isValid && styles.isValid)
  return (
    <div className={fieldClassName}>
      {renderLabel(label, isLabelHidden, textareaId)}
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
          <Icon name="alert" />
          {error}
        </p>
      )}
    </div>
  )
}
