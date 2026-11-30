import type { Messages } from '../locale/messages.ts'

export const errors: Messages['errors'] = {
  invalidCredentials: 'Wrong email or password.',
  accountExists: 'An account with this email already exists. Try signing in.',
  tooManyAttempts: 'Too many attempts. Wait a minute and try again.',
  tooManyRequests: 'Too many requests. Wait a minute and try again.',
  weakMasterPassword: (minLength: number) => `The password must be at least ${minLength} characters long.`,
  sessionLocked: 'The session has ended. Sign in again.',
  invalidCurrentPassword: 'The current password is wrong. Nothing was changed.',
  vaultChanged:
    'Your entries changed while the password was being changed (perhaps in another tab). Nothing was changed — try again.',
  vaultTooLarge:
    'Too many entries to change the password in one go: the re-encrypted vault exceeds 4 MB. Nothing was changed.',
  sessionExpired: 'Your session has expired. Sign in again.',
  entryNotFound: 'Entry not found: it may have been deleted already.',
  entryTooLarge: 'The entry is too large. Shorten the value or the note.',
  entryFieldRequired: (fieldName: string) => `Fill in the “${fieldName}” field.`,
  entryFieldTooLong: (fieldName: string, maxLength: number) =>
    `The “${fieldName}” field can hold at most ${maxLength} characters.`,
  fieldsRequired: 'Add at least one field.',
  fieldsTooMany: (maxCount: number) => `At most ${maxCount} extra fields.`,
  customFieldNameRequired: 'Enter the field name.',
  customFieldNameTooLong: (maxLength: number) => `A field name can hold at most ${maxLength} characters.`,
  customFieldValueTooLong: (maxLength: number) => `A field value can hold at most ${maxLength} characters.`,
  decryption: 'Could not decrypt the data.',
  backupNotJson: 'The file is damaged or is not JSON.',
  backupNotSkrynka: 'This is not a Skrynka backup file.',
  backupUnsupportedVersion: 'This backup was made by an incompatible version of Skrynka.',
  backupMalformed: 'The backup file is damaged.',
  backupPassword: 'The password does not match this backup.',
  staleImport: 'The password changed after the file was checked. Choose the file again.',
  network: 'No connection to the server. Check your internet connection.',
  unexpectedResponse: 'The server responded in an unexpected format.',
  requestRejected: 'The server rejected the request.',
  server: 'Server error. Try again later.',
  unknown: 'Something unexpected went wrong.',
}
