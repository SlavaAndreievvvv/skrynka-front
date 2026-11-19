/** Login and registration screens. */
export const auth = {
  modeSwitchLabel: 'Вхід або реєстрація',
  loginTab: 'Вхід',
  registerTab: 'Реєстрація',
  loginTitle: 'Відкрити сховище',
  registerTitle: 'Створити сховище',
  emailLabel: 'Email',
  masterPasswordLabel: 'Пароль',
  masterPasswordConfirmationLabel: 'Повторіть пароль',
  masterPasswordHint: (minLength: number) =>
    `Щонайменше ${minLength} символів. Довга фраза з кількох слів надійніша за короткий складний пароль.`,
  showPassword: 'Показати пароль',
  hidePassword: 'Сховати пароль',
  recoveryWarningTitle: 'Пароль неможливо відновити',
  recoveryWarningText:
    'Його не знає ніхто, крім вас: сервер зберігає лише зашифровані дані. Якщо ви забудете пароль, доступ до записів буде втрачено назавжди.',
  recoveryWarningAccept: 'Я розумію, що забутий пароль неможливо відновити',
  loginSubmit: 'Увійти',
  registerSubmit: 'Створити сховище',
  submitting: 'Перевіряємо…',
} as const
