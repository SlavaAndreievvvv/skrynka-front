import type { PluralWords } from '../locale/messages.ts'

/** Plural forms of «запис» for Intl.PluralRules('uk') categories. */
const entryCountWords: PluralWords = { one: 'запис', few: 'записи', many: 'записів', other: 'запису' }

export const vault = {
  entryCountWords,
  entryFieldNames: {
    name: 'Назва',
    label: 'Тип',
    username: 'Логін',
    url: 'Адреса сайту',
    value: 'Значення',
    note: 'Нотатка',
  },

  title: 'Записи',
  loading: 'Розшифровуємо записи…',
  loadFailed: 'Не вдалося завантажити записи.',
  retryButton: 'Спробувати ще раз',
  emptyTitle: 'У сховищі ще немає записів',
  emptyText: 'Додайте пароль, ключ чи токен. Він шифрується ще в браузері, сервер бачить лише шифротекст.',
  noMatches: 'Нічого не знайдено',
  noMatchesText: 'Спробуйте іншу назву або оберіть «Усі» у фільтрі.',
  unreadableEntries: (entryCount: string) =>
    `Не вдалося розшифрувати: ${entryCount}. Решта записів доступна.`,

  searchLabel: 'Пошук',
  searchPlaceholder: 'Назва, тип, логін, сайт або нотатка',
  labelFilterName: 'Фільтр за типом',
  allLabels: 'Усі',

  hiddenValue: '••••••••',
  showValue: 'Показати',
  hideValue: 'Сховати',
  copyValue: 'Копіювати',
  copyUsername: 'Копіювати логін',
  opensInNewTab: '(відкриється в новій вкладці)',
  urlPlaceholder: 'example.com',
  copied: 'Скопійовано.',
  clipboardClearsIn: (seconds: number) => `Буфер обміну очиститься через ${seconds} с.`,
  copyFailed: 'Не вдалося скопіювати. Дозвольте сторінці доступ до буфера обміну.',

  addEntryButton: 'Додати запис',
  editButton: 'Редагувати',
  removeButton: 'Видалити',
  cancelButton: 'Скасувати',
  moreActions: 'Дії із записом',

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
} as const
