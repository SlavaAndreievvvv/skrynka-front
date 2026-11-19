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
  copied: 'Скопійовано.',
  clipboardClearsIn: (seconds: number) => `Буфер обміну очиститься через ${seconds} с.`,
  copyFailed: 'Не вдалося скопіювати. Дозвольте сторінці доступ до буфера обміну.',

  addEntryButton: 'Додати запис',
  editButton: 'Редагувати',
  removeButton: 'Видалити',
  cancelButton: 'Скасувати',

  createTitle: 'Новий запис',
  editTitle: 'Редагувати запис',
  labelHint: 'Оберіть зі списку або введіть свій тип.',
  revealToEdit: 'Показати, щоб змінити',
  saveButton: 'Зберегти',
  saveBusy: 'Шифруємо…',

  removeTitle: 'Видалити запис?',
  removeWarning: (entryName: string) => `Запис «${entryName}» буде видалено назавжди. Це не можна скасувати.`,
  removeBusy: 'Видаляємо…',

  generator: {
    title: 'Генератор паролів',
    lengthLabel: 'Довжина',
    lengthRange: (min: number, max: number) => `Ціле число від ${min} до ${max}.`,
    charsetNames: {
      lower: 'Малі літери (a–z)',
      upper: 'Великі літери (A–Z)',
      digits: 'Цифри (0–9)',
      symbols: 'Символи (!@#…)',
    },
    noCharsets: 'Оберіть хоча б один набір символів.',
    generateButton: 'Згенерувати',
  },

  exportButton: 'Експортувати бекап',
  exportBusy: 'Готуємо бекап…',
  exportHint: 'Файл містить лише зашифровані записи.',
} as const
