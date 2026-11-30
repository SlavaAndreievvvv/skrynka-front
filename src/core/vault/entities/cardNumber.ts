/** Card numbers are 12–19 digits; spaces and dashes are only formatting. */
const CARD_NUMBER_PATTERN = /^\d{12,19}$/
const NUMBER_FORMATTING = /[\s-]/g
const VISIBLE_DIGITS = 4

/** «4242 4242 4242 4242» → «•••• 4242» for a card that is not revealed; null when it is not a card number. */
export function maskCardNumber(cardNumber: string): string | null {
  const digits = cardNumber.replace(NUMBER_FORMATTING, '')
  if (!CARD_NUMBER_PATTERN.test(digits)) return null
  return `•••• ${digits.slice(-VISIBLE_DIGITS)}`
}
