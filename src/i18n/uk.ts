/** Every UI string. Components never hard-code text. */
export const uk = {
  app: {
    name: 'Skrynka',
    tagline: 'Менеджер паролів з шифруванням на клієнті.',
  },

  vault: {
    /** Plural forms of «запис» for Intl.PluralRules('uk') categories. */
    entryCountWords: { one: 'запис', few: 'записи', many: 'записів', other: 'запису' },
    entryFieldNames: { name: 'Назва', label: 'Тип', value: 'Значення', note: 'Нотатка' },
  },

  errors: {
    invalidCredentials: 'Невірний email або майстер-пароль.',
    accountExists: 'Акаунт із цим email уже існує. Спробуйте увійти.',
    tooManyAttempts: 'Забагато спроб. Зачекайте хвилину й спробуйте знову.',
    tooManyRequests: 'Забагато запитів. Зачекайте хвилину й спробуйте знову.',
    weakMasterPassword: (minLength: number) =>
      `Майстер-пароль має містити щонайменше ${minLength} символів.`,
    sessionLocked: 'Сховище заблоковано. Увійдіть знову.',
    sessionExpired: 'Сесія завершилася. Увійдіть знову.',
    entryNotFound: 'Запис не знайдено: можливо, його вже видалено.',
    entryTooLarge: 'Запис завеликий. Скоротіть значення або нотатку.',
    entryFieldRequired: (fieldName: string) => `Заповніть поле «${fieldName}».`,
    entryFieldTooLong: (fieldName: string, maxLength: number) =>
      `Поле «${fieldName}» може містити не більше ${maxLength} символів.`,
    decryption: 'Не вдалося розшифрувати дані.',
    network: 'Немає зв’язку із сервером. Перевірте інтернет.',
    unexpectedResponse: 'Сервер відповів у неочікуваному форматі.',
    requestRejected: 'Сервер відхилив запит.',
    server: 'Помилка сервера. Спробуйте пізніше.',
    unknown: 'Сталася несподівана помилка.',
  },
} as const
