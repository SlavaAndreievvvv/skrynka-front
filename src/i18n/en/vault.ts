import type { Messages } from '../locale/messages.ts'

export const vault: Messages['vault'] = {
  entryCountWords: { one: 'entry', other: 'entries' },
  entryFieldNames: {
    name: 'Name',
    label: 'Type',
    username: 'Username',
    url: 'Website',
    value: 'Value',
    note: 'Note',
  },

  title: 'Entries',
  loading: 'Decrypting entries…',
  loadFailed: 'Could not load the entries.',
  retryButton: 'Try again',
  emptyTitle: 'Your vault has no entries yet',
  emptyText: 'Add a password, key or token. It is encrypted right in the browser; the server sees only ciphertext.',
  noMatches: 'Nothing found',
  noMatchesText: 'Try another name or choose “All” in the filter.',
  unreadableEntries: (entryCount: string) =>
    `Could not decrypt: ${entryCount}. The other entries are available.`,

  searchLabel: 'Search',
  searchPlaceholder: 'Name, type, username, website or note',
  labelFilterName: 'Filter by type',
  allLabels: 'All',

  hiddenValue: '••••••••',
  showValue: 'Show',
  hideValue: 'Hide',
  copyValue: 'Copy',
  copyUsername: 'Copy username',
  opensInNewTab: '(opens in a new tab)',
  urlPlaceholder: 'example.com',
  copied: 'Copied.',
  clipboardClearsIn: (seconds: number) => `The clipboard will be cleared in ${seconds} s.`,
  copyFailed: 'Could not copy. Allow this page to access the clipboard.',

  addEntryButton: 'Add entry',
  editButton: 'Edit',
  removeButton: 'Delete',
  cancelButton: 'Cancel',
  moreActions: 'Entry actions',

  createTitle: 'New entry',
  editTitle: 'Edit entry',
  labelHint: 'Pick one from the list or type your own.',
  revealToEdit: 'Show to edit',
  saveButton: 'Save',
  saveBusy: 'Encrypting…',

  removeTitle: 'Delete the entry?',
  removeWarning: (entryName: string) => `The entry “${entryName}” will be deleted for good. This cannot be undone.`,
  removeBusy: 'Deleting…',

  generator: {
    title: 'Password generator',
    lengthLabel: 'Length',
    lengthRange: (min: number, max: number) => `A whole number from ${min} to ${max}.`,
    charsetNames: {
      lower: 'Lowercase (a–z)',
      upper: 'Uppercase (A–Z)',
      digits: 'Digits (0–9)',
      symbols: 'Symbols (!@#…)',
    },
    noCharsets: 'Choose at least one character set.',
    generateButton: 'Generate',
  },
}
