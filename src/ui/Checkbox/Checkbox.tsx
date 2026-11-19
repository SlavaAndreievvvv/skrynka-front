import { useId, type InputHTMLAttributes } from 'react'
import { Icon } from '#ui/Icon/index.ts'
import styles from './Checkbox.module.css'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> {
  label: string
  name: string
  error?: string
}

export const Checkbox = ({ label, name, error, ...inputAttributes }: CheckboxProps) => {
  const inputId = useId()
  const errorId = `${inputId}-error`

  return (
    <div className={styles.field}>
      <label className={styles.row} htmlFor={inputId}>
        <input
          {...inputAttributes}
          id={inputId}
          name={name}
          type="checkbox"
          className={styles.box}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p id={errorId} className={styles.error}>
          <Icon name="alert" />
          {error}
        </p>
      )}
    </div>
  )
}
