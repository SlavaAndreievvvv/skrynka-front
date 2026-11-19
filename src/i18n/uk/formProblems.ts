/** Field-level problems of the credentials forms. */
export const formProblems = {
  emailInvalid: 'Введіть коректний email.',
  passwordMissing: 'Введіть майстер-пароль.',
  passwordTooShort: (minLength: number) =>
    `Майстер-пароль має містити щонайменше ${minLength} символів.`,
  passwordUnchanged: 'Новий майстер-пароль має відрізнятися від поточного.',
  passwordsDiffer: 'Паролі не збігаються.',
  warningNotAccepted: 'Підтвердіть, що розумієте: пароль неможливо відновити.',
} as const
