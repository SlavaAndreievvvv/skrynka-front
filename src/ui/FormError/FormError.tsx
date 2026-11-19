import { Banner } from '#ui/Banner/index.ts'

interface FormErrorProps {
  message: string | undefined
}

export const FormError = ({ message }: FormErrorProps) => {
  if (!message) return null
  return (
    <Banner tone="error" role="alert">
      {message}
    </Banner>
  )
}
