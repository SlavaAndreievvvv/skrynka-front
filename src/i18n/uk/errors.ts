export const errors = {
  invalidCredentials: 'Невірний email або пароль.',
  accountExists: 'Акаунт із цим email уже існує. Спробуйте увійти.',
  tooManyAttempts: 'Забагато спроб. Зачекайте хвилину й спробуйте знову.',
  tooManyRequests: 'Забагато запитів. Зачекайте хвилину й спробуйте знову.',
  weakMasterPassword: (minLength: number) =>
    `Пароль має містити щонайменше ${minLength} символів.`,
  sessionLocked: 'Сеанс завершено. Увійдіть знову.',
  invalidCurrentPassword: 'Поточний пароль невірний. Нічого не змінено.',
  vaultChanged:
    'Поки змінювався пароль, записи змінилися (можливо, в іншій вкладці). Нічого не змінено — спробуйте ще раз.',
  vaultTooLarge:
    'Записів забагато, щоб змінити пароль за один раз: перешифроване сховище перевищує 4 МБ. Нічого не змінено.',
  sessionExpired: 'Сесія завершилася. Увійдіть знову.',
  entryNotFound: 'Запис не знайдено: можливо, його вже видалено.',
  entryTooLarge: 'Запис завеликий. Скоротіть значення або нотатку.',
  entryFieldRequired: (fieldName: string) => `Заповніть поле «${fieldName}».`,
  entryFieldTooLong: (fieldName: string, maxLength: number) =>
    `Поле «${fieldName}» може містити не більше ${maxLength} символів.`,
  decryption: 'Не вдалося розшифрувати дані.',
  backupNotJson: 'Файл пошкоджений або це не JSON.',
  backupNotSkrynka: 'Це не файл бекапу Skrynka.',
  backupUnsupportedVersion: 'Цей бекап створено несумісною версією Skrynka.',
  backupMalformed: 'Файл бекапу пошкоджений.',
  backupPassword: 'Пароль не підходить до цього бекапу.',
  staleImport: 'Пароль змінився після перевірки файлу. Виберіть файл ще раз.',
  network: 'Немає зв’язку із сервером. Перевірте інтернет.',
  unexpectedResponse: 'Сервер відповів у неочікуваному форматі.',
  requestRejected: 'Сервер відхилив запит.',
  server: 'Помилка сервера. Спробуйте пізніше.',
  unknown: 'Сталася несподівана помилка.',
} as const
