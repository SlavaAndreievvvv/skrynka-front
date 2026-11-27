import type { Messages } from '../locale/messages.ts'

export const auth: Messages['auth'] = {
  modeSwitchLabel: 'Sign in or sign up',
  loginTab: 'Sign in',
  registerTab: 'Sign up',
  loginTitle: 'Open your vault',
  registerTitle: 'Create a vault',
  emailLabel: 'Email',
  masterPasswordLabel: 'Password',
  masterPasswordConfirmationLabel: 'Repeat password',
  masterPasswordHint: (minLength: number) =>
    `At least ${minLength} characters. A long phrase of several words is stronger than a short complex password.`,
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  recoveryWarningTitle: 'The password cannot be recovered',
  recoveryWarningText:
    'Nobody knows it but you: the server stores only encrypted data. If you forget your password, your entries are lost for good.',
  recoveryWarningAccept: 'I understand that a forgotten password cannot be recovered',
  loginSubmit: 'Sign in',
  registerSubmit: 'Create vault',
  submitting: 'Checking…',
}
