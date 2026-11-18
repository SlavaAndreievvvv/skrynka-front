import styles from './FormError.module.css'

interface FormErrorProps {
  message: string | undefined
}

/** Form-level error, announced by screen readers as soon as it appears. */
export function FormError({ message }: FormErrorProps) {
  if (!message) return null
  return (
    <p role="alert" className={styles.error}>
      {message}
    </p>
  )
}
