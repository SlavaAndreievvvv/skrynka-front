/** Login and registration screens. */
export const auth = {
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
} as const
