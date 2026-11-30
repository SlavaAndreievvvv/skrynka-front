import type { TemplateFieldNames } from '../entities/entryTemplates.ts'

/** Ukrainian template field names, as app/services.ts passes them from i18n. */
export const TEST_FIELD_NAMES: TemplateFieldNames = {
  value: 'Значення',
  login: 'Логін',
  password: 'Пароль',
  cardNumber: 'Номер картки',
  cardholder: 'Власник',
  expiry: 'Термін дії',
  cvv: 'CVV',
  pin: 'PIN',
  networkName: 'Назва мережі',
  privateKey: 'Приватний ключ',
  publicKey: 'Публічний ключ',
  host: 'Хост',
}
