/** User-facing text for every error class (see formatters/errorMessages.ts). */
export const errors = {
  invalidCredentials: 'Невірний email або майстер-пароль.',
  accountExists: 'Акаунт із цим email уже існує. Спробуйте увійти.',
  tooManyAttempts: 'Забагато спроб. Зачекайте хвилину й спробуйте знову.',
  tooManyRequests: 'Забагато запитів. Зачекайте хвилину й спробуйте знову.',
  weakMasterPassword: (minLength: number) =>
    `Майстер-пароль має містити щонайменше ${minLength} символів.`,
  sessionLocked: 'Сеанс завершено. Увійдіть знову.',
  invalidCurrentPassword: 'Поточний майстер-пароль невірний. Нічого не змінено.',
  vaultChanged:
    'Поки змінювався пароль, записи змінилися (можливо, в іншій вкладці). Нічого не змінено — спробуйте ще раз.',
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
} as const
