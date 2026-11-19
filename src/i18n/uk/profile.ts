/** Profile screen, navigation of the unlocked app and logout. */
export const profile = {
  navLabel: 'Розділи',
  vaultTab: 'Сховище',
  profileTab: 'Профіль',
  logoutButton: 'Вийти',

  title: 'Профіль',

  accountTitle: 'Акаунт',
  emailLabel: 'Email',
  recoveryNote:
    'Пароль неможливо відновити: його не знає ніхто, крім вас. Зберігайте його надійно.',

  encryptionTitle: 'Шифрування',
  encryptionNote: 'Записи шифруються у вашому браузері — сервер бачить лише шифротекст.',
  kdfAlgorithmLabel: 'Виведення ключа',
  kdfIterationsLabel: 'Ітерації',
  cipherLabel: 'Шифр',

  securityTitle: 'Безпека',
  autoLogoutNote: (minutes: number) => `Автоматичний вихід після ${minutes} хв без активності.`,
  clipboardNote: (seconds: number) => `Скопійовані значення стираються з буфера обміну через ${seconds} с.`,

  changePasswordTitle: 'Змінити пароль',
  changePasswordNote:
    'Усі записи буде перешифровано новим ключем прямо у вашому браузері. Інші пристрої та вкладки вийдуть з акаунта.',
  currentPasswordLabel: 'Поточний пароль',
  newPasswordLabel: 'Новий пароль',
  newPasswordConfirmationLabel: 'Повторіть новий пароль',
  changePasswordSubmit: 'Змінити пароль',
  changePasswordBusy: 'Перешифровуємо записи…',
  passwordChanged: 'Пароль змінено.',
  passwordChangedBackupNote:
    'Старі бекапи відкриваються лише старим паролем — експортуйте новий нижче.',

  backupTitle: 'Резервна копія',
  backupNote:
    'Файл містить лише зашифровані записи та параметри ключа. Прочитати його можна тільки з вашим паролем.',
  exportButton: 'Експортувати бекап',
  exportBusy: 'Готуємо бекап…',
} as const
