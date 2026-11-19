import { Banner } from '#ui/Banner/index.ts'

interface FormErrorProps {
  message: string | undefined
}

/** Form-level error, announced by screen readers as soon as it appears. */
export function FormError({ message }: FormErrorProps) {
  if (!message) return null
  return (
    <Banner tone="error" role="alert">
      {message}
    </Banner>
  )
}
