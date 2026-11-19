/** Vault screens. */
export const vault = {
  /** Plural forms of «запис» for Intl.PluralRules('uk') categories. */
  entryCountWords: { one: 'запис', few: 'записи', many: 'записів', other: 'запису' },
  entryFieldNames: { name: 'Назва', label: 'Тип', value: 'Значення', note: 'Нотатка' },
  signedInAs: (email: string) => `Ви увійшли як ${email}`,
  lockButton: 'Заблокувати',

  title: 'Записи',
  loading: 'Розшифровуємо записи…',
  loadFailed: 'Не вдалося завантажити записи.',
  retryButton: 'Спробувати ще раз',
  empty: 'У сховищі ще немає записів.',
  noMatches: 'Нічого не знайдено.',
  unreadableEntries: (entryCount: string) =>
    `Не вдалося розшифрувати: ${entryCount}. Решта записів доступна.`,

  searchLabel: 'Пошук',
  searchPlaceholder: 'Назва, тип або нотатка',
  labelFilterName: 'Фільтр за типом',
  allLabels: 'Усі',

  hiddenValue: '••••••••',
  showValue: 'Показати',
  hideValue: 'Сховати',
  copyValue: 'Копіювати',
  copied: (seconds: number) => `Скопійовано. Буфер обміну очиститься через ${seconds} с.`,
  copyFailed: 'Не вдалося скопіювати. Дозвольте сторінці доступ до буфера обміну.',

  exportButton: 'Експортувати бекап',
  exportBusy: 'Готуємо бекап…',
  exportHint: 'Файл містить лише зашифровані записи.',
} as const
