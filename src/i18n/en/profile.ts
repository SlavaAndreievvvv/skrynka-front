import type { Messages } from '../locale/messages.ts'

export const profile: Messages['profile'] = {
  navLabel: 'Sections',
  vaultTab: 'Vault',
  profileTab: 'Profile',
  logoutButton: 'Sign out',

  title: 'Profile',

  accountTitle: 'Account',
  emailLabel: 'Email',
  recoveryNote: 'The password cannot be recovered: nobody knows it but you. Keep it somewhere safe.',

  encryptionTitle: 'Encryption',
  encryptionNote: 'Entries are encrypted in your browser — the server sees only ciphertext.',
  kdfAlgorithmLabel: 'Key derivation',
  kdfIterationsLabel: 'Iterations',
  cipherLabel: 'Cipher',

  languageTitle: 'Interface language',

  securityTitle: 'Security',
  autoLogoutNote: (minutes: number) => `Automatic sign-out after ${minutes} min of inactivity.`,
  clipboardNote: (seconds: number) => `Copied values are wiped from the clipboard after ${seconds} s.`,

  changePasswordTitle: 'Change password',
  changePasswordNote:
    'All entries will be re-encrypted with a new key right in your browser. Other devices and tabs will be signed out.',
  currentPasswordLabel: 'Current password',
  newPasswordLabel: 'New password',
  newPasswordConfirmationLabel: 'Repeat new password',
  changePasswordSubmit: 'Change password',
  changePasswordBusy: 'Re-encrypting entries…',
  passwordChanged: 'Password changed.',
  passwordChangedBackupNote: 'Old backups open only with the old password — export a new one below.',

  backupTitle: 'Backup',
  backupNote:
    'The file contains only encrypted entries and the key parameters. It can be read only with your password.',
  importButton: 'Import backup',
  importChecking: 'Checking the file…',
  importTooLarge: (maxMegabytes: number) => `The file is too large: ${maxMegabytes} MB at most.`,
  importPasswordNote: (date: string) =>
    `This backup (${date}) was made with a different password. Enter the password that was in use when it was exported.`,
  importPasswordLabel: 'Backup password',
  importCheckButton: 'Check',
  importSummary: (date: string, email: string) => `Backup from ${date} (${email})`,
  importNewLabel: 'New',
  importDuplicateLabel: 'Already in the vault',
  importUnreadableLabel: 'Could not be read',
  importNothingNew: 'No new entries — everything is already in the vault.',
  importConfirm: (entryCount: string) => `Import ${entryCount}`,
  importProgress: (importedCount: number, totalCount: number) => `Imported ${importedCount} of ${totalCount}…`,
  importDone: (entryCount: string) => `Imported ${entryCount}.`,
  doneButton: 'Done',
  cancelButton: 'Cancel',

  exportButton: 'Export backup',
  exportBusy: 'Preparing the backup…',
}
