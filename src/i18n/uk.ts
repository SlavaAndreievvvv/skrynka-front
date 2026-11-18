/** Every UI string. Components never hard-code text. */
export const uk = {
  app: {
    name: 'Skrynka',
    tagline: 'Менеджер паролів з шифруванням на клієнті.',
  },

  auth: {
    modeSwitchLabel: 'Вхід або реєстрація',
    loginTab: 'Вхід',
    registerTab: 'Реєстрація',
    loginTitle: 'Відкрити сховище',
    registerTitle: 'Створити сховище',
    emailLabel: 'Email',
    masterPasswordLabel: 'Майстер-пароль',
    masterPasswordConfirmationLabel: 'Повторіть майстер-пароль',
    masterPasswordHint: (minLength: number) =>
      `Щонайменше ${minLength} символів. Довга фраза з кількох слів надійніша за короткий складний пароль.`,
    showPassword: 'Показати пароль',
    hidePassword: 'Сховати пароль',
    recoveryWarningTitle: 'Майстер-пароль неможливо відновити',
    recoveryWarningText:
      'Його не знає ніхто, крім вас: сервер зберігає лише зашифровані дані. Якщо ви забудете майстер-пароль, доступ до записів буде втрачено назавжди.',
    recoveryWarningAccept: 'Я розумію, що забутий майстер-пароль неможливо відновити',
    loginSubmit: 'Увійти',
    registerSubmit: 'Створити сховище',
    submitting: 'Перевіряємо…',
  },

  formProblems: {
    emailInvalid: 'Введіть коректний email.',
    passwordMissing: 'Введіть майстер-пароль.',
    passwordTooShort: (minLength: number) =>
      `Майстер-пароль має містити щонайменше ${minLength} символів.`,
    passwordsDiffer: 'Паролі не збігаються.',
    warningNotAccepted: 'Підтвердіть, що розумієте: пароль неможливо відновити.',
  },

  vault: {
    /** Plural forms of «запис» for Intl.PluralRules('uk') categories. */
    entryCountWords: { one: 'запис', few: 'записи', many: 'записів', other: 'запису' },
    entryFieldNames: { name: 'Назва', label: 'Тип', value: 'Значення', note: 'Нотатка' },
    signedInAs: (email: string) => `Ви увійшли як ${email}`,
    lockButton: 'Заблокувати',
    entriesComingSoon: 'Список записів з’явиться на наступному етапі.',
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
