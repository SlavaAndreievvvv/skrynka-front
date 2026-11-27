import type { Messages } from '../locale/messages.ts'

export const formProblems: Messages['formProblems'] = {
  emailInvalid: 'Enter a valid email.',
  passwordMissing: 'Enter the password.',
  passwordTooShort: (minLength: number) => `The password must be at least ${minLength} characters long.`,
  passwordUnchanged: 'The new password must differ from the current one.',
  passwordsDiffer: 'The passwords do not match.',
  warningNotAccepted: 'Confirm that you understand: the password cannot be recovered.',
}
