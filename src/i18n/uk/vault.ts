/** Vault screens. */
export const vault = {
  /** Plural forms of «запис» for Intl.PluralRules('uk') categories. */
  entryCountWords: { one: 'запис', few: 'записи', many: 'записів', other: 'запису' },
  entryFieldNames: { name: 'Назва', label: 'Тип', value: 'Значення', note: 'Нотатка' },
  signedInAs: (email: string) => `Ви увійшли як ${email}`,
  lockButton: 'Заблокувати',
  entriesComingSoon: 'Список записів з’явиться на наступному етапі.',
} as const
