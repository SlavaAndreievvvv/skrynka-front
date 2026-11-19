/** Field-level problems of the credentials forms. */
export const formProblems = {
  emailInvalid: 'Введіть коректний email.',
  passwordMissing: 'Введіть пароль.',
  passwordTooShort: (minLength: number) =>
    `Пароль має містити щонайменше ${minLength} символів.`,
  passwordUnchanged: 'Новий пароль має відрізнятися від поточного.',
  passwordsDiffer: 'Паролі не збігаються.',
  warningNotAccepted: 'Підтвердіть, що розумієте: пароль неможливо відновити.',
} as const
